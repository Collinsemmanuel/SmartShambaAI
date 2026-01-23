import { supabaseAdmin } from '../config/supabase';
import {
  Facility,
  FacilityType,
  FacilityStatus,
  FacilitySummary,
  FacilityService,
  FacilityBooking,
  BookingStatus,
  FacilityAvailability,
  FacilityWithDistance,
  CreateBookingRequest,
  NearbyFacilitiesRequest,
  Cooperative,
  FloccaProject,
  ExtensionOfficer,
  Ward
} from '../types/facilities.types';

export class FacilitiesService {
  /**
   * Get all facilities with optional filters
   */
  async getFacilities(filters?: {
    type?: FacilityType;
    status?: FacilityStatus;
    ward?: string;
    sub_county?: string;
  }): Promise<Facility[]> {
    let query = supabaseAdmin
      .from('facilities')
      .select('*')
      .order('name');

    if (filters?.type) {
      query = query.eq('type', filters.type);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    if (filters?.ward) {
      query = query.eq('ward', filters.ward);
    }
    if (filters?.sub_county) {
      query = query.eq('sub_county', filters.sub_county);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Get facility statistics for dashboard/landing page
   */
  async getStats(): Promise<{
    total: number;
    by_type: Record<string, number>;
    by_sub_county: Record<string, number>;
    with_capacity: number;
    average_rating: number;
  }> {
    // Get all facilities
    const { data: facilities, error } = await supabaseAdmin
      .from('facilities')
      .select('type, sub_county, capacity_value, average_rating')
      .eq('status', 'operational');

    if (error) throw new Error(error.message);

    const facilitiesList = facilities || [];

    // Calculate stats
    const by_type: Record<string, number> = {};
    const by_sub_county: Record<string, number> = {};
    let with_capacity = 0;
    let total_rating = 0;
    let rated_count = 0;

    for (const f of facilitiesList) {
      // Count by type
      by_type[f.type] = (by_type[f.type] || 0) + 1;

      // Count by sub-county
      if (f.sub_county) {
        by_sub_county[f.sub_county] = (by_sub_county[f.sub_county] || 0) + 1;
      }

      // Count with capacity
      if (f.capacity_value && f.capacity_value > 0) {
        with_capacity++;
      }

      // Calculate average rating
      if (f.average_rating) {
        total_rating += f.average_rating;
        rated_count++;
      }
    }

    return {
      total: facilitiesList.length,
      by_type,
      by_sub_county,
      with_capacity,
      average_rating: rated_count > 0 ? Math.round((total_rating / rated_count) * 10) / 10 : 0,
    };
  }

  /**
   * Get facility by ID
   */
  async getFacilityById(id: string): Promise<Facility | null> {
    const { data, error } = await supabaseAdmin
      .from('facilities')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }
    return data;
  }

  /**
   * Get facility by code
   */
  async getFacilityByCode(code: string): Promise<Facility | null> {
    const { data, error } = await supabaseAdmin
      .from('facilities')
      .select('*')
      .eq('code', code)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }
    return data;
  }

  /**
   * Find facilities near a location using Haversine formula
   */
  async findNearbyFacilities(request: NearbyFacilitiesRequest): Promise<FacilityWithDistance[]> {
    const { latitude, longitude, radius_km = 10, type, status = 'operational' } = request;

    // Use raw SQL for distance calculation
    const { data, error } = await supabaseAdmin.rpc('find_facilities_nearby', {
      p_latitude: latitude,
      p_longitude: longitude,
      p_radius_km: radius_km,
      p_type: type || null
    });

    if (error) {
      // Fallback to client-side filtering if function doesn't exist
      console.log('RPC failed, using client-side distance calculation');
      return this.findNearbyFacilitiesClientSide(request);
    }

    return data || [];
  }

  /**
   * Client-side fallback for nearby search
   */
  private async findNearbyFacilitiesClientSide(
    request: NearbyFacilitiesRequest
  ): Promise<FacilityWithDistance[]> {
    const { latitude, longitude, radius_km = 10, type, status = 'operational' } = request;

    let query = supabaseAdmin
      .from('facilities')
      .select('*')
      .eq('status', status);

    if (type) {
      query = query.eq('type', type);
    }

    const { data, error } = await query;

    if (error) throw new Error(error.message);

    // Calculate distances and filter
    const facilitiesWithDistance = (data || [])
      .map(facility => ({
        ...facility,
        distance_km: this.calculateDistance(
          latitude,
          longitude,
          facility.gps_latitude,
          facility.gps_longitude
        )
      }))
      .filter(f => f.distance_km <= radius_km)
      .sort((a, b) => a.distance_km - b.distance_km);

    return facilitiesWithDistance;
  }

  /**
   * Calculate distance using Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 100) / 100;
  }

  private toRad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Get facility services
   */
  async getFacilityServices(facilityId: string): Promise<FacilityService[]> {
    const { data, error } = await supabaseAdmin
      .from('facility_services')
      .select('*')
      .eq('facility_id', facilityId)
      .eq('is_available', true);

    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Get facility availability
   */
  async getFacilityAvailability(facilityId: string): Promise<FacilityAvailability | null> {
    const facility = await this.getFacilityById(facilityId);
    if (!facility) return null;

    const available_capacity = (facility.capacity_value || 0) - (facility.current_utilization || 0);
    const utilization_percentage = facility.capacity_value
      ? ((facility.current_utilization || 0) / facility.capacity_value) * 100
      : 0;

    return {
      facility_id: facility.id,
      facility_name: facility.name,
      capacity_value: facility.capacity_value || 0,
      capacity_unit: facility.capacity_unit || '',
      current_utilization: facility.current_utilization || 0,
      available_capacity: Math.max(0, available_capacity),
      utilization_percentage: Math.round(utilization_percentage * 100) / 100
    };
  }

  /**
   * Create a booking
   */
  async createBooking(userId: string, request: CreateBookingRequest): Promise<FacilityBooking> {
    const { data, error } = await supabaseAdmin
      .from('facility_bookings')
      .insert({
        user_id: userId,
        facility_id: request.facility_id,
        service_id: request.service_id,
        cooperative_id: request.cooperative_id,
        purpose: request.purpose,
        commodity_type: request.commodity_type,
        quantity: request.quantity,
        quantity_unit: request.quantity_unit,
        start_date: request.start_date,
        end_date: request.end_date,
        contact_phone: request.contact_phone,
        notification_preference: request.notification_preference || 'whatsapp',
        status: 'pending'
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  /**
   * Get user bookings
   */
  async getUserBookings(userId: string): Promise<FacilityBooking[]> {
    const { data, error } = await supabaseAdmin
      .from('facility_bookings')
      .select(`
        *,
        facilities:facility_id (name, code, type),
        facility_services:service_id (name)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Update booking status
   */
  async updateBookingStatus(
    bookingId: string,
    status: BookingStatus,
    respondedBy?: string,
    notes?: string
  ): Promise<FacilityBooking> {
    const updateData: any = { status };

    if (respondedBy) {
      updateData.responded_by = respondedBy;
      updateData.responded_at = new Date().toISOString();
    }
    if (notes) {
      updateData.response_notes = notes;
    }
    if (status === 'completed') {
      updateData.completed_at = new Date().toISOString();
    }

    const { data, error } = await supabaseAdmin
      .from('facility_bookings')
      .update(updateData)
      .eq('id', bookingId)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  // =====================
  // COOPERATIVES
  // =====================

  /**
   * Get all cooperatives
   */
  async getCooperatives(filters?: {
    ward?: string;
    commodity?: string;
    flocca_partner?: boolean;
  }): Promise<Cooperative[]> {
    let query = supabaseAdmin
      .from('cooperatives')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (filters?.ward) {
      query = query.eq('ward', filters.ward);
    }
    if (filters?.flocca_partner !== undefined) {
      query = query.eq('flocca_partner', filters.flocca_partner);
    }
    if (filters?.commodity) {
      query = query.contains('primary_commodity', [filters.commodity]);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Get cooperative by ID
   */
  async getCooperativeById(id: string): Promise<Cooperative | null> {
    const { data, error } = await supabaseAdmin
      .from('cooperatives')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }
    return data;
  }

  /**
   * Join a cooperative
   */
  async joinCooperative(userId: string, cooperativeId: string, role?: string): Promise<void> {
    const { error } = await supabaseAdmin
      .from('cooperative_memberships')
      .insert({
        user_id: userId,
        cooperative_id: cooperativeId,
        role: role || 'member',
        status: 'active'
      });

    if (error) {
      if (error.code === '23505') {
        throw new Error('Already a member of this cooperative');
      }
      throw new Error(error.message);
    }
  }

  /**
   * Get user's cooperative memberships
   */
  async getUserCooperatives(userId: string): Promise<any[]> {
    const { data, error } = await supabaseAdmin
      .from('cooperative_memberships')
      .select(`
        *,
        cooperatives:cooperative_id (*)
      `)
      .eq('user_id', userId)
      .eq('status', 'active');

    if (error) throw new Error(error.message);
    return data || [];
  }

  // =====================
  // FLOCCA PROJECTS
  // =====================

  /**
   * Get FLLoCA projects
   */
  async getFloccaProjects(filters?: {
    ward?: string;
    sector?: string;
    status?: string;
  }): Promise<FloccaProject[]> {
    let query = supabaseAdmin
      .from('flocca_projects')
      .select('*')
      .order('created_at', { ascending: false });

    if (filters?.ward) {
      query = query.eq('ward', filters.ward);
    }
    if (filters?.sector) {
      query = query.eq('sector', filters.sector);
    }
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Get FLLoCA project by ID
   */
  async getFloccaProjectById(id: string): Promise<FloccaProject | null> {
    const { data, error } = await supabaseAdmin
      .from('flocca_projects')
      .select(`
        *,
        facilities:facility_id (*)
      `)
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }
    return data;
  }

  // =====================
  // EXTENSION OFFICERS
  // =====================

  /**
   * Get extension officers
   */
  async getExtensionOfficers(subCounty?: string): Promise<ExtensionOfficer[]> {
    let query = supabaseAdmin
      .from('extension_officers')
      .select('*')
      .eq('is_active', true)
      .order('sub_county');

    if (subCounty) {
      query = query.eq('sub_county', subCounty);
    }

    const { data, error } = await query;
    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Find nearest extension officer
   */
  async findNearestExtensionOfficer(ward: string): Promise<ExtensionOfficer | null> {
    // First get the ward's sub_county
    const { data: wardData } = await supabaseAdmin
      .from('wards')
      .select('sub_county')
      .eq('name', ward)
      .single();

    const subCounty = wardData?.sub_county;

    const { data, error } = await supabaseAdmin
      .from('extension_officers')
      .select('*')
      .eq('is_active', true)
      .eq('sub_county', subCounty || '')
      .limit(1)
      .single();

    if (error) {
      // Try broader search
      const { data: fallback } = await supabaseAdmin
        .from('extension_officers')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .single();
      return fallback || null;
    }
    return data;
  }

  // =====================
  // WARDS
  // =====================

  /**
   * Get all wards
   */
  async getWards(): Promise<Ward[]> {
    const { data, error } = await supabaseAdmin
      .from('wards')
      .select('*')
      .order('name');

    if (error) throw new Error(error.message);
    return data || [];
  }

  /**
   * Get ward by name
   */
  async getWardByName(name: string): Promise<Ward | null> {
    const { data, error } = await supabaseAdmin
      .from('wards')
      .select('*')
      .ilike('name', name)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(error.message);
    }
    return data;
  }

  // =====================
  // STORAGE SEARCH (for WhatsApp bot)
  // =====================

  /**
   * Find storage for a commodity near a location
   */
  async findStorageForCommodity(
    commodity: string,
    latitude: number,
    longitude: number,
    quantity?: number
  ): Promise<FacilityWithDistance[]> {
    // Get facilities that can store this commodity
    const storageTypes: FacilityType[] = ['eco_cooler', 'aggregation_center', 'seed_bank', 'input_store'];

    const facilities = await this.findNearbyFacilities({
      latitude,
      longitude,
      radius_km: 30,
      status: 'operational'
    });

    // Filter by storage types and commodity support
    const storageFacilities = facilities.filter(f => {
      if (!storageTypes.includes(f.type)) return false;

      // Check if facility supports this commodity
      const specs = f.specifications as any;
      if (specs?.crops_supported) {
        const supported = specs.crops_supported.map((c: string) => c.toLowerCase());
        if (!supported.includes(commodity.toLowerCase())) return false;
      }

      // Check capacity if quantity specified
      if (quantity) {
        const available = (f.capacity_value || 0) - (f.current_utilization || 0);
        if (available < quantity) return false;
      }

      return true;
    });

    return storageFacilities;
  }
}

export const facilitiesService = new FacilitiesService();
