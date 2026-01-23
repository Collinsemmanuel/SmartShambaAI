// =============================================================================
// FACILITIES, COOPERATIVES & FLOCCA TYPES
// =============================================================================

// -----------------------------------------------------------------------------
// ENUMS
// -----------------------------------------------------------------------------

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

export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'rejected'
  | 'expired';

export type ProjectSector =
  | 'agriculture'
  | 'water'
  | 'environment'
  | 'livestock'
  | 'fisheries'
  | 'forestry'
  | 'energy'
  | 'infrastructure';

export type ProjectStatus =
  | 'planned'
  | 'procurement'
  | 'implementation'
  | 'completed'
  | 'operational';

// -----------------------------------------------------------------------------
// WARD
// -----------------------------------------------------------------------------

export interface Ward {
  id: string;
  code: string;
  name: string;
  sub_county: string;
  county: string;
  center_latitude?: number;
  center_longitude?: number;
  boundary?: Record<string, any>; // GeoJSON Polygon
  area_sq_km?: number;
  population?: number;
  households?: number;
  farming_households?: number;
  primary_crops?: string[];
  primary_livestock?: string[];
  agro_ecological_zone?: string;
  vulnerability_score?: number;
  drought_risk?: 'low' | 'moderate' | 'high' | 'very_high';
  flood_risk?: 'low' | 'moderate' | 'high' | 'very_high';
  elevation_min_m?: number;
  elevation_max_m?: number;
  annual_rainfall_mm?: number;
  rainfall_pattern?: 'bimodal' | 'unimodal';
  ward_administrator?: string;
  administrator_phone?: string;
  created_at: string;
  updated_at: string;
}

// -----------------------------------------------------------------------------
// COOPERATIVE
// -----------------------------------------------------------------------------

export interface Cooperative {
  id: string;
  name: string;
  registration_number?: string;
  registration_date?: string;
  description?: string;
  mission?: string;
  ward?: string;
  sub_county?: string;
  county: string;
  physical_address?: string;
  gps_latitude?: number;
  gps_longitude?: number;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  chairperson_name?: string;
  chairperson_phone?: string;
  secretary_name?: string;
  secretary_phone?: string;
  treasurer_name?: string;
  member_count: number;
  male_members: number;
  female_members: number;
  youth_members: number;
  primary_commodity?: string[];
  activities?: string[];
  share_capital_kes?: number;
  annual_turnover_kes?: number;
  owned_facility_ids?: string[];
  is_active: boolean;
  is_verified: boolean;
  verified_by?: string;
  verified_at?: string;
  flocca_partner: boolean;
  wcpc_member: boolean;
  created_at: string;
  updated_at: string;
}

export interface CooperativeMembership {
  id: string;
  user_id: string;
  cooperative_id: string;
  member_number?: string;
  role?: string;
  status: 'active' | 'suspended' | 'withdrawn';
  joined_at: string;
  shares_held: number;
  share_value_kes: number;
  created_at: string;
}

// -----------------------------------------------------------------------------
// FACILITY
// -----------------------------------------------------------------------------

export interface FacilitySpecifications {
  // Eco-cooler specific
  dimensions?: string;
  technology?: string;
  ventilation?: string;
  insulation?: string;
  crops_supported?: string[];
  storage_method?: Record<string, string>;

  // Water project specific
  type?: string;
  depth_m?: number;
  yield_m3_per_hour?: number;
  pipeline_length_km?: number;
  solar_powered?: boolean;
  storage_capacity_m3?: number;
  catchment_protected?: boolean;
  components?: string[];
  villages_served?: string[];

  // General
  services?: string[];
  [key: string]: unknown;
}

export interface OperatingHours {
  monday?: { open: string; close: string } | 'closed';
  tuesday?: { open: string; close: string } | 'closed';
  wednesday?: { open: string; close: string } | 'closed';
  thursday?: { open: string; close: string } | 'closed';
  friday?: { open: string; close: string } | 'closed';
  saturday?: { open: string; close: string } | 'closed';
  sunday?: { open: string; close: string } | 'closed';
}

export interface PricingInfo {
  storage_per_bag_per_month_kes?: number;
  membership_fee_kes?: number;
  annual_subscription_kes?: number;
  aggregation_fee_per_kg_kes?: number;
  [key: string]: number | undefined;
}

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
  specifications?: FacilitySpecifications;
  operating_hours?: OperatingHours;
  is_24_hours: boolean;
  contact_name?: string;
  contact_phone?: string;
  contact_whatsapp?: string;
  contact_email?: string;
  ownership_type?: 'government' | 'cooperative' | 'private' | 'community';
  owner_cooperative_id?: string;
  owner_organization_id?: string;
  is_free: boolean;
  pricing_info?: PricingInfo;
  accepts_mpesa: boolean;
  mpesa_till_number?: string;
  flocca_project_id?: string;
  photo_urls?: string[];
  average_rating?: number;
  total_ratings: number;
  beneficiary_count: number;
  verified: boolean;
  verified_by?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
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
  availability_notes?: string;
  requires_booking: boolean;
  advance_booking_days?: number;
  created_at: string;
}

export interface FacilityInventory {
  id: string;
  facility_id: string;
  commodity_type: string;
  variety?: string;
  current_quantity: number;
  quantity_unit: string;
  market_price_per_unit?: number;
  last_updated_at: string;
  last_updated_by?: string;
}

// -----------------------------------------------------------------------------
// FACILITY BOOKING
// -----------------------------------------------------------------------------

export interface FacilityBooking {
  id: string;
  booking_reference: string;
  facility_id: string;
  user_id: string;
  service_id?: string;
  cooperative_id?: string;
  purpose?: string;
  commodity_type?: string;
  quantity?: number;
  quantity_unit?: string;
  start_date: string;
  end_date?: string;
  status: BookingStatus;
  quoted_price?: number;
  final_price?: number;
  deposit_paid: number;
  payment_status: 'unpaid' | 'partial' | 'paid';
  payment_method?: 'mpesa' | 'cash' | 'bank';
  mpesa_receipt?: string;
  contact_phone?: string;
  notification_preference: 'telegram' | 'whatsapp' | 'web' | 'sms';
  responded_at?: string;
  responded_by?: string;
  response_notes?: string;
  completed_at?: string;
  completion_notes?: string;
  user_rating?: number;
  user_feedback?: string;
  created_at: string;
  updated_at: string;
}

// -----------------------------------------------------------------------------
// FACILITY RATING
// -----------------------------------------------------------------------------

export interface FacilityRating {
  id: string;
  facility_id: string;
  user_id: string;
  booking_id?: string;
  rating: number;
  review?: string;
  cleanliness_rating?: number;
  service_rating?: number;
  value_rating?: number;
  is_public: boolean;
  facility_response?: string;
  responded_at?: string;
  created_at: string;
}

// -----------------------------------------------------------------------------
// FLOCCA PROJECT
// -----------------------------------------------------------------------------

export interface ProjectIntervention {
  name: string;
  status: 'planned' | 'in_progress' | 'completed';
  notes?: string;
}

export interface ExpectedOutcome {
  metric: string;
  target: number;
  unit: string;
  actual?: number;
}

export interface FloccaProject {
  id: string;
  project_code: string;
  name: string;
  description?: string;
  objectives?: string[];
  sector: ProjectSector;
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
  actual_completion_date?: string;
  status: ProjectStatus;
  progress_percentage: number;
  target_beneficiaries_direct?: number;
  target_beneficiaries_indirect?: number;
  actual_beneficiaries?: number;
  implementing_agency?: string;
  contractor_name?: string;
  contractor_contact?: string;
  wcpc_endorsed: boolean;
  wcpc_endorsement_date?: string;
  interventions?: ProjectIntervention[];
  expected_outcomes?: ExpectedOutcome[];
  facility_id?: string;
  photo_urls?: string[];
  document_urls?: string[];
  county_contact_name?: string;
  county_contact_phone?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectMilestone {
  id: string;
  project_id: string;
  name: string;
  description?: string;
  order_index?: number;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed';
  planned_date?: string;
  actual_date?: string;
  progress_percentage: number;
  notes?: string;
  photo_urls?: string[];
  created_at: string;
  updated_at: string;
}

// -----------------------------------------------------------------------------
// EXTENSION OFFICER
// -----------------------------------------------------------------------------

export interface ExtensionOfficer {
  id: string;
  contact_id?: string;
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
  available_days?: string[];
  office_hours?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// -----------------------------------------------------------------------------
// WARD CLIMATE DATA
// -----------------------------------------------------------------------------

export interface WardClimateData {
  id: string;
  ward_id: string;
  year: number;
  month?: number;
  temp_avg?: number;
  temp_min?: number;
  temp_max?: number;
  rainfall_mm?: number;
  rainy_days?: number;
  spi_value?: number;
  drought_status?: 'normal' | 'watch' | 'warning' | 'emergency';
  ipc_phase?: number;
  food_insecure_population?: number;
  crop_condition?: 'good' | 'fair' | 'poor' | 'critical';
  livestock_condition?: 'good' | 'fair' | 'poor' | 'critical';
  data_source?: string;
  created_at: string;
}

// -----------------------------------------------------------------------------
// API RESPONSE TYPES
// -----------------------------------------------------------------------------

export interface FacilityWithDistance extends Facility {
  distance_km: number;
}

export interface FacilitySummary {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  status: FacilityStatus;
  ward?: string;
  sub_county?: string;
  gps_latitude: number;
  gps_longitude: number;
  capacity_value?: number;
  capacity_unit?: string;
  current_utilization?: number;
  utilization_percentage: number;
  average_rating?: number;
  total_ratings: number;
  contact_phone?: string;
  is_free: boolean;
  cooperative_name?: string;
  flocca_project_name?: string;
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

export interface FloccaDashboardStats {
  ward: string;
  sub_county: string;
  total_projects: number;
  total_budget: number;
  total_disbursed: number;
  avg_progress: number;
  total_direct_beneficiaries: number;
  completed_projects: number;
  ongoing_projects: number;
}

// -----------------------------------------------------------------------------
// REQUEST TYPES
// -----------------------------------------------------------------------------

export interface NearbyFacilitiesRequest {
  latitude: number;
  longitude: number;
  radius_km?: number;
  type?: FacilityType;
  status?: FacilityStatus;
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

export interface UpdateBookingStatusRequest {
  status: BookingStatus;
  response_notes?: string;
  final_price?: number;
}

export interface CreateRatingRequest {
  facility_id: string;
  booking_id?: string;
  rating: number;
  review?: string;
  cleanliness_rating?: number;
  service_rating?: number;
  value_rating?: number;
}

export interface JoinCooperativeRequest {
  cooperative_id: string;
  role?: string;
}

// -----------------------------------------------------------------------------
// WHATSAPP BOT RESPONSE TYPES
// -----------------------------------------------------------------------------

export interface FacilityRecommendation {
  facility: FacilitySummary;
  distance_km: number;
  available_capacity?: number;
  recommended_services?: FacilityService[];
  contact_info: {
    name?: string;
    phone?: string;
    whatsapp?: string;
  };
  directions_url?: string;
}

export interface StorageSearchResult {
  query: {
    commodity: string;
    quantity?: number;
    location: { lat: number; lng: number };
  };
  recommendations: FacilityRecommendation[];
  nearest_extension_officer?: ExtensionOfficer;
}
