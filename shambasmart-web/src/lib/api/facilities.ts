import { api } from './client';

// =============================================================================
// TYPES
// =============================================================================

export type FacilityType =
  | 'eco_cooler'
  | 'aggregation_center'
  | 'water_project'
  | 'processing_plant'
  | 'seed_bank'
  | 'input_store'
  | 'market_shed'
  | 'training_center'
  | 'veterinary_clinic'
  | 'agrovet'
  | 'extension_office'
  | 'research_station';

export type FacilityStatus =
  | 'operational'
  | 'under_construction'
  | 'planned'
  | 'maintenance'
  | 'decommissioned';

export interface Facility {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  description?: string;
  ward?: string;
  sub_county?: string;
  county: string;
  physical_address?: string;
  location_description?: string;
  gps_latitude: number;
  gps_longitude: number;
  plus_code?: string;
  status: FacilityStatus;
  capacity_value?: number;
  capacity_unit?: string;
  current_utilization?: number;
  specifications?: Record<string, unknown>;
  operating_hours?: Record<string, unknown>;
  is_24_hours: boolean;
  contact_name?: string;
  contact_phone?: string;
  contact_whatsapp?: string;
  contact_email?: string;
  ownership_type?: 'government' | 'cooperative' | 'private' | 'community';
  is_free: boolean;
  pricing_info?: Record<string, number>;
  accepts_mpesa: boolean;
  mpesa_till_number?: string;
  photo_urls?: string[];
  average_rating?: number;
  total_ratings: number;
  beneficiary_count: number;
  verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface FacilityWithDistance extends Facility {
  distance_km: number;
}

export interface FacilityService {
  id: string;
  facility_id: string;
  name: string;
  name_sw?: string;
  description?: string;
  description_sw?: string;
  is_free: boolean;
  price?: number;
  price_unit?: string;
  is_available: boolean;
  requires_booking: boolean;
}

export interface Ward {
  id: string;
  code: string;
  name: string;
  sub_county: string;
  county: string;
  center_latitude?: number;
  center_longitude?: number;
  population?: number;
  farming_households?: number;
  primary_crops?: string[];
  vulnerability_score?: number;
  drought_risk?: string;
}

export interface ExtensionOfficer {
  id: string;
  first_name: string;
  last_name?: string;
  title?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  ward?: string;
  sub_county?: string;
  office_location?: string;
  office_latitude?: number;
  office_longitude?: number;
  specializations?: string[];
  is_active: boolean;
}

export interface Cooperative {
  id: string;
  name: string;
  registration_number?: string;
  description?: string;
  ward?: string;
  sub_county?: string;
  county: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  chairperson_name?: string;
  chairperson_phone?: string;
  member_count: number;
  male_members: number;
  female_members: number;
  youth_members: number;
  primary_commodity?: string[];
  activities?: string[];
  is_active: boolean;
  flocca_partner: boolean;
}

export interface FloccaProject {
  id: string;
  project_code: string;
  name: string;
  description?: string;
  objectives?: string[];
  sector: string;
  project_type?: string;
  ward: string;
  sub_county?: string;
  county: string;
  location_name?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  budget_kes?: number;
  disbursed_kes: number;
  start_date?: string;
  end_date?: string;
  status: string;
  progress_percentage: number;
  target_beneficiaries_direct?: number;
  target_beneficiaries_indirect?: number;
  actual_beneficiaries?: number;
  facility_id?: string;
}

export interface FacilityAvailability {
  facility_id: string;
  facility_name: string;
  capacity_value: number;
  capacity_unit: string;
  current_utilization: number;
  available_capacity: number;
  utilization_percentage: number;
}

export interface CreateBookingRequest {
  facility_id: string;
  service_id?: string;
  cooperative_id?: string;
  purpose?: string;
  commodity_type?: string;
  quantity?: number;
  quantity_unit?: string;
  start_date: string;
  end_date?: string;
  contact_phone?: string;
  notification_preference?: 'telegram' | 'whatsapp' | 'web' | 'sms';
}

export interface FacilityBooking {
  id: string;
  booking_reference: string;
  facility_id: string;
  user_id: string;
  purpose?: string;
  commodity_type?: string;
  quantity?: number;
  quantity_unit?: string;
  start_date: string;
  end_date?: string;
  status: string;
  contact_phone?: string;
  created_at: string;
}

// =============================================================================
// API RESPONSE TYPES
// =============================================================================

interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  error?: string;
}

// =============================================================================
// API SERVICE
// =============================================================================

export const facilitiesApi = {
  // -------------------------------------------------------------------------
  // STATS
  // -------------------------------------------------------------------------

  /**
   * Get facility statistics for dashboard/landing page
   */
  getStats: () =>
    api.get<ApiResponse<{
      total: number;
      by_type: Record<FacilityType, number>;
      by_sub_county: Record<string, number>;
      with_capacity: number;
      average_rating: number;
    }>>('/facilities/stats'),

  // -------------------------------------------------------------------------
  // FACILITIES
  // -------------------------------------------------------------------------

  /**
   * Get all facilities with optional filters
   */
  getFacilities: (params?: {
    type?: FacilityType;
    status?: FacilityStatus;
    ward?: string;
    sub_county?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.type) searchParams.set('type', params.type);
    if (params?.status) searchParams.set('status', params.status);
    if (params?.ward) searchParams.set('ward', params.ward);
    if (params?.sub_county) searchParams.set('sub_county', params.sub_county);
    const query = searchParams.toString();
    return api.get<ApiResponse<Facility[]>>(`/facilities${query ? `?${query}` : ''}`);
  },

  /**
   * Get facility by ID
   */
  getFacilityById: (id: string) =>
    api.get<ApiResponse<Facility & { services?: FacilityService[] }>>(`/facilities/${id}`),

  /**
   * Get facility availability
   */
  getFacilityAvailability: (id: string) =>
    api.get<ApiResponse<FacilityAvailability>>(`/facilities/${id}/availability`),

  /**
   * Get facility services
   */
  getFacilityServices: (id: string) =>
    api.get<ApiResponse<FacilityService[]>>(`/facilities/${id}/services`),

  /**
   * Find facilities near a location
   */
  getNearbyFacilities: (
    lat: number,
    lng: number,
    radius?: number,
    type?: FacilityType
  ) => {
    const params = new URLSearchParams({
      lat: lat.toString(),
      lng: lng.toString(),
    });
    if (radius) params.set('radius', radius.toString());
    if (type) params.set('type', type);
    return api.get<ApiResponse<FacilityWithDistance[]>>(`/facilities/nearby?${params}`);
  },

  /**
   * Search for storage facilities for a commodity
   */
  searchStorage: (
    commodity: string,
    lat: number,
    lng: number,
    quantity?: number
  ) => {
    const params = new URLSearchParams({
      commodity,
      lat: lat.toString(),
      lng: lng.toString(),
    });
    if (quantity) params.set('quantity', quantity.toString());
    return api.get<ApiResponse<FacilityWithDistance[]>>(`/facilities/storage/search?${params}`);
  },

  // -------------------------------------------------------------------------
  // WARDS
  // -------------------------------------------------------------------------

  /**
   * Get all wards
   */
  getWards: () =>
    api.get<ApiResponse<Ward[]>>('/facilities/wards'),

  /**
   * Get ward by name
   */
  getWardByName: (name: string) =>
    api.get<ApiResponse<Ward>>(`/facilities/wards/${encodeURIComponent(name)}`),

  // -------------------------------------------------------------------------
  // EXTENSION OFFICERS
  // -------------------------------------------------------------------------

  /**
   * Get extension officers
   */
  getExtensionOfficers: (subCounty?: string) => {
    const query = subCounty ? `?sub_county=${encodeURIComponent(subCounty)}` : '';
    return api.get<ApiResponse<ExtensionOfficer[]>>(`/facilities/extension${query}`);
  },

  /**
   * Find nearest extension officer for a ward
   */
  getNearestExtensionOfficer: (ward: string) =>
    api.get<ApiResponse<ExtensionOfficer>>(
      `/facilities/extension/nearest?ward=${encodeURIComponent(ward)}`
    ),

  // -------------------------------------------------------------------------
  // COOPERATIVES
  // -------------------------------------------------------------------------

  /**
   * Get all cooperatives
   */
  getCooperatives: (params?: {
    ward?: string;
    commodity?: string;
    flocca_partner?: boolean;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.ward) searchParams.set('ward', params.ward);
    if (params?.commodity) searchParams.set('commodity', params.commodity);
    if (params?.flocca_partner !== undefined) {
      searchParams.set('flocca_partner', params.flocca_partner.toString());
    }
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    const query = searchParams.toString();
    return api.get<ApiResponse<Cooperative[]>>(`/facilities/cooperatives${query ? `?${query}` : ''}`);
  },

  /**
   * Get cooperative by ID
   */
  getCooperativeById: (id: string) =>
    api.get<ApiResponse<Cooperative>>(`/facilities/cooperatives/${id}`),

  /**
   * Join a cooperative (protected)
   */
  joinCooperative: (id: string, role?: string, token?: string) =>
    api.post<ApiResponse<void>>(
      `/facilities/cooperatives/${id}/join`,
      { role },
      token
    ),

  /**
   * Get user's cooperative memberships (protected)
   */
  getUserCooperatives: (token: string) =>
    api.get<ApiResponse<Array<{ cooperative: Cooperative; role: string }>>>(
      '/facilities/cooperatives/me',
      token
    ),

  // -------------------------------------------------------------------------
  // FLOCCA PROJECTS
  // -------------------------------------------------------------------------

  /**
   * Get FLLoCA projects
   */
  getFloccaProjects: (params?: {
    ward?: string;
    sector?: string;
    status?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.ward) searchParams.set('ward', params.ward);
    if (params?.sector) searchParams.set('sector', params.sector);
    if (params?.status) searchParams.set('status', params.status);
    const query = searchParams.toString();
    return api.get<ApiResponse<FloccaProject[]>>(`/facilities/flocca${query ? `?${query}` : ''}`);
  },

  /**
   * Get FLLoCA project by ID
   */
  getFloccaProjectById: (id: string) =>
    api.get<ApiResponse<FloccaProject>>(`/facilities/flocca/${id}`),

  // -------------------------------------------------------------------------
  // BOOKINGS
  // -------------------------------------------------------------------------

  /**
   * Create a booking (protected)
   */
  createBooking: (data: CreateBookingRequest, token: string) =>
    api.post<ApiResponse<FacilityBooking>>(
      `/facilities/${data.facility_id}/book`,
      data,
      token
    ),

  /**
   * Get user's bookings (protected)
   */
  getUserBookings: (token: string) =>
    api.get<ApiResponse<FacilityBooking[]>>('/facilities/bookings/me', token),
};

// =============================================================================
// CONSTANTS
// =============================================================================

export const FACILITY_TYPE_LABELS: Record<FacilityType, { en: string; sw: string; icon: string; color: string }> = {
  eco_cooler: { en: 'Cold Storage', sw: 'Uhifadhi Baridi', icon: '🧊', color: '#22c55e' },
  aggregation_center: { en: 'Aggregation Center', sw: 'Kituo cha Ukusanyaji', icon: '🏪', color: '#84cc16' },
  water_project: { en: 'Water Project', sw: 'Mradi wa Maji', icon: '💧', color: '#0ea5e9' },
  processing_plant: { en: 'Processing Plant', sw: 'Kiwanda cha Usindikaji', icon: '🏭', color: '#6366f1' },
  seed_bank: { en: 'Seed Bank', sw: 'Benki ya Mbegu', icon: '🌱', color: '#eab308' },
  input_store: { en: 'Input Store', sw: 'Duka la Pembejeo', icon: '🛒', color: '#f97316' },
  market_shed: { en: 'Market Shed', sw: 'Banda la Soko', icon: '🏬', color: '#ec4899' },
  training_center: { en: 'Training Center', sw: 'Kituo cha Mafunzo', icon: '📚', color: '#06b6d4' },
  veterinary_clinic: { en: 'Vet Clinic', sw: 'Kliniki ya Mifugo', icon: '🏥', color: '#ef4444' },
  agrovet: { en: 'Agrovet', sw: 'Agrovet', icon: '💊', color: '#f43f5e' },
  extension_office: { en: 'Extension Office', sw: 'Ofisi ya Ugani', icon: '🌾', color: '#f59e0b' },
  research_station: { en: 'Research Station', sw: 'Kituo cha Utafiti', icon: '🔬', color: '#8b5cf6' },
};

export const NAKURU_CENTER = { lat: -0.3031, lng: 36.0800 };

export const NAKURU_BOUNDS = {
  north: 0.5,
  south: -1.0,
  east: 36.5,
  west: 35.2,
};
