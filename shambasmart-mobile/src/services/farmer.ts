// Farmer service for ShambaSmart Mobile
// Provides CRUD operations with dual-write to Supabase (source of truth) and SQLite (offline cache)

import { supabase } from '../lib/supabase';
import { execute, getFirst } from '../lib/db';
import type { Farmer, FarmerProfileSetup, LocalFarmer } from '../types/farmer';

/**
 * Create a new farmer profile
 * Performs dual write: Supabase (source of truth) + SQLite (offline cache)
 */
export const createFarmer = async (
  userId: string,
  profile: FarmerProfileSetup
): Promise<Farmer> => {
  const now = new Date().toISOString();

  const farmerData = {
    id: userId,
    full_name: profile.full_name,
    phone: profile.phone || null,
    sub_county: profile.sub_county,
    farm_size_acres: profile.farm_size_acres,
    crops: profile.crops,
    livestock: profile.livestock,
    years_farming: profile.years_farming,
    location: null, // Set later with GPS
    profile_photo_url: null,
    created_at: now,
    updated_at: now,
  };

  // 1. Write to Supabase (source of truth)
  const { data, error } = await supabase
    .from('farmers')
    .insert({
      ...farmerData,
      crops: farmerData.crops, // Supabase handles JSONB arrays natively
      livestock: farmerData.livestock,
    })
    .select()
    .single();

  if (error) throw error;

  // 2. Write to SQLite (offline cache)
  await execute(
    `INSERT OR REPLACE INTO farmers (
      id, full_name, phone, sub_county, farm_size_acres,
      crops, livestock, years_farming, latitude, longitude,
      profile_photo_url, created_at, updated_at, synced_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      farmerData.id,
      farmerData.full_name,
      farmerData.phone,
      farmerData.sub_county,
      farmerData.farm_size_acres,
      JSON.stringify(farmerData.crops), // SQLite stores arrays as JSON strings
      JSON.stringify(farmerData.livestock),
      farmerData.years_farming,
      null, // latitude
      null, // longitude
      null, // profile_photo_url
      farmerData.created_at,
      farmerData.updated_at,
      now, // synced_at
    ]
  );

  return data as Farmer;
};

/**
 * Update an existing farmer profile
 * Performs dual write: Supabase + SQLite
 */
export const updateFarmer = async (
  userId: string,
  updates: Partial<FarmerProfileSetup>
): Promise<Farmer> => {
  const now = new Date().toISOString();

  // 1. Update Supabase
  const { data, error } = await supabase
    .from('farmers')
    .update({ ...updates, updated_at: now })
    .eq('id', userId)
    .select()
    .single();

  if (error) throw error;

  // 2. Update SQLite cache
  // Build dynamic UPDATE statement based on provided fields
  const fields = Object.keys(updates);
  if (fields.length > 0) {
    const setClause = fields.map((f) => `${f} = ?`).join(', ');
    const values = fields.map((f) => {
      const val = (updates as Record<string, unknown>)[f];
      return Array.isArray(val) ? JSON.stringify(val) : (val as string | number | null);
    });

    await execute(
      `UPDATE farmers SET ${setClause}, updated_at = ?, synced_at = ? WHERE id = ?`,
      [...values, now, now, userId]
    );
  }

  return data as Farmer;
};

/**
 * Get farmer by ID
 * Prefers SQLite for offline capability, falls back to Supabase
 */
export const getFarmer = async (userId: string): Promise<Farmer | null> => {
  // Try SQLite first (fast, offline-capable)
  try {
    const result = await getFirst<LocalFarmer>(
      'SELECT * FROM farmers WHERE id = ?',
      [userId]
    );

    if (result) {
      // Transform LocalFarmer to Farmer
      return {
        id: result.id,
        full_name: result.full_name,
        phone: result.phone,
        sub_county: result.sub_county,
        farm_size_acres: result.farm_size_acres,
        crops: typeof result.crops === 'string' ? JSON.parse(result.crops) : result.crops || [],
        livestock: typeof result.livestock === 'string' ? JSON.parse(result.livestock) : result.livestock || [],
        years_farming: result.years_farming,
        profile_photo_url: result.profile_photo_url,
        location:
          result.latitude != null && result.longitude != null
            ? { latitude: result.latitude, longitude: result.longitude }
            : null,
        created_at: result.created_at,
        updated_at: result.updated_at,
      };
    }
  } catch (err) {
    console.warn('SQLite read failed, trying Supabase:', err);
  }

  // Fallback to Supabase
  const { data, error } = await supabase
    .from('farmers')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;

  // Cache the fetched data in SQLite for future offline access
  try {
    const farmer = data as Farmer;
    await execute(
      `INSERT OR REPLACE INTO farmers (
        id, full_name, phone, sub_county, farm_size_acres,
        crops, livestock, years_farming, latitude, longitude,
        profile_photo_url, created_at, updated_at, synced_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        farmer.id,
        farmer.full_name,
        farmer.phone,
        farmer.sub_county,
        farmer.farm_size_acres,
        JSON.stringify(farmer.crops),
        JSON.stringify(farmer.livestock),
        farmer.years_farming,
        farmer.location?.latitude ?? null,
        farmer.location?.longitude ?? null,
        farmer.profile_photo_url,
        farmer.created_at,
        farmer.updated_at,
        new Date().toISOString(),
      ]
    );
  } catch (cacheErr) {
    console.warn('Failed to cache farmer in SQLite:', cacheErr);
  }

  return data as Farmer;
};

/**
 * Check if a farmer profile exists for the given user
 */
export const farmerExists = async (userId: string): Promise<boolean> => {
  const farmer = await getFarmer(userId);
  return farmer !== null;
};

/**
 * Sync farmer data from Supabase to SQLite
 * Useful for refreshing local cache when online
 */
export const syncFarmerFromCloud = async (userId: string): Promise<Farmer | null> => {
  const { data, error } = await supabase
    .from('farmers')
    .select('*')
    .eq('id', userId)
    .single();

  if (error || !data) return null;

  const farmer = data as Farmer;
  const now = new Date().toISOString();

  // Update SQLite cache
  await execute(
    `INSERT OR REPLACE INTO farmers (
      id, full_name, phone, sub_county, farm_size_acres,
      crops, livestock, years_farming, latitude, longitude,
      profile_photo_url, created_at, updated_at, synced_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      farmer.id,
      farmer.full_name,
      farmer.phone,
      farmer.sub_county,
      farmer.farm_size_acres,
      JSON.stringify(farmer.crops),
      JSON.stringify(farmer.livestock),
      farmer.years_farming,
      farmer.location?.latitude ?? null,
      farmer.location?.longitude ?? null,
      farmer.profile_photo_url,
      farmer.created_at,
      farmer.updated_at,
      now,
    ]
  );

  return farmer;
};
