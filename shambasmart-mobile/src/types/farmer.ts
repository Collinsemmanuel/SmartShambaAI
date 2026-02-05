// Farmer types for ShambaSmart Mobile
// Defines the data structures for farmer profiles, ID cards, and related constants

/**
 * Core farmer profile (matches Supabase schema)
 * This is the main farmer entity stored both remotely and locally
 */
export interface Farmer {
  id: string;
  full_name: string;
  phone: string | null;
  location: { latitude: number; longitude: number } | null;
  sub_county: string | null;
  farm_size_acres: number | null;
  crops: string[];
  livestock: string[];
  years_farming: number | null;
  profile_photo_url: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Profile setup form data
 * Used during initial profile creation flow
 */
export interface FarmerProfileSetup {
  full_name: string;
  phone: string;
  sub_county: string;
  farm_size_acres: number;
  crops: string[];
  livestock: string[];
  years_farming: number;
}

/**
 * Farmer ID card data (what displays on the digital farmer ID)
 * Subset of Farmer with QR code data for verification
 */
export interface FarmerIdCard {
  id: string;
  full_name: string;
  sub_county: string;
  farm_size_acres: number;
  crops: string[];
  member_since: string;
  qr_code_data: string; // JSON stringified ID + name for QR
}

/**
 * Profile completion tracking
 * Helps users understand what fields are missing
 */
export interface ProfileCompletion {
  percentage: number;
  missing_fields: string[];
}

/**
 * Local database representation of a farmer
 * Includes sync tracking fields not in Supabase
 */
export interface LocalFarmer extends Omit<Farmer, 'location'> {
  latitude: number | null;
  longitude: number | null;
  profile_completion: number;
  synced_at: string | null;
}

/**
 * Calculate profile completion percentage
 */
export function calculateProfileCompletion(farmer: Partial<Farmer>): ProfileCompletion {
  const requiredFields = [
    'full_name',
    'phone',
    'sub_county',
    'farm_size_acres',
    'crops',
    'livestock',
    'years_farming',
  ];

  const missingFields: string[] = [];

  for (const field of requiredFields) {
    const value = farmer[field as keyof typeof farmer];
    if (value === null || value === undefined) {
      missingFields.push(field);
    } else if (Array.isArray(value) && value.length === 0) {
      missingFields.push(field);
    } else if (typeof value === 'string' && value.trim() === '') {
      missingFields.push(field);
    }
  }

  const completedCount = requiredFields.length - missingFields.length;
  const percentage = Math.round((completedCount / requiredFields.length) * 100);

  return {
    percentage,
    missing_fields: missingFields,
  };
}

/**
 * Generate QR code data for farmer ID card
 */
export function generateQrCodeData(farmer: Pick<Farmer, 'id' | 'full_name'>): string {
  return JSON.stringify({
    id: farmer.id,
    name: farmer.full_name,
    app: 'shambasmart',
    v: 1,
  });
}

// ============================================
// Nakuru County Constants
// ============================================

/**
 * Nakuru sub-counties for dropdown selection
 */
export const NAKURU_SUB_COUNTIES = [
  'Nakuru Town East',
  'Nakuru Town West',
  'Naivasha',
  'Gilgil',
  'Molo',
  'Njoro',
  'Rongai',
  'Subukia',
  'Kuresoi North',
  'Kuresoi South',
  'Bahati',
] as const;

export type NakuruSubCounty = (typeof NAKURU_SUB_COUNTIES)[number];

/**
 * Common crops grown in Nakuru County
 */
export const COMMON_CROPS = [
  'Maize',
  'Wheat',
  'Potatoes',
  'Vegetables',
  'Beans',
  'Pyrethrum',
  'Tea',
  'Coffee',
  'Flowers',
] as const;

export type CommonCrop = (typeof COMMON_CROPS)[number];

/**
 * Common livestock raised in Nakuru County
 */
export const COMMON_LIVESTOCK = [
  'Dairy Cattle',
  'Beef Cattle',
  'Sheep',
  'Goats',
  'Poultry',
  'Pigs',
  'Rabbits',
  'Bees',
] as const;

export type CommonLivestock = (typeof COMMON_LIVESTOCK)[number];
