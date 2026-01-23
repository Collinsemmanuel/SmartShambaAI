-- =============================================================================
-- SHAMBASMART COMMUNITY FACILITIES & FLOCCA INTEGRATION
-- =============================================================================
-- Migration: 001_community_facilities.sql
-- Purpose: Add tables for community facilities, cooperatives, FLLoCA projects
-- Author: ShambaSmart Team
-- Date: January 2026
-- =============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enable PostGIS for advanced geospatial queries (if available)
-- CREATE EXTENSION IF NOT EXISTS postgis;

-- =============================================================================
-- NEW ENUMS
-- =============================================================================

-- Facility types
CREATE TYPE facility_type AS ENUM (
    'eco_cooler',           -- Zero-energy cold storage (like Kiptororo)
    'aggregation_center',   -- Produce collection/sorting
    'water_project',        -- Boreholes, springs, dams
    'processing_plant',     -- Value addition facilities
    'seed_bank',            -- Community seed storage
    'input_store',          -- Fertilizers, chemicals storage
    'market_shed',          -- Covered market area
    'training_center',      -- Agricultural training facility
    'veterinary_clinic',    -- Animal health services
    'agrovet',              -- Agricultural input shop
    'extension_office',     -- Government extension office
    'research_station'      -- KALRO, university research
);

-- Facility operational status
CREATE TYPE facility_status AS ENUM (
    'operational',          -- Fully functional
    'under_construction',   -- Being built
    'planned',              -- Approved but not started
    'maintenance',          -- Temporarily closed for repairs
    'decommissioned'        -- No longer in use
);

-- Booking status
CREATE TYPE booking_status AS ENUM (
    'pending',              -- Awaiting confirmation
    'confirmed',            -- Booking accepted
    'in_progress',          -- Currently using facility
    'completed',            -- Successfully completed
    'cancelled',            -- User cancelled
    'rejected',             -- Facility rejected booking
    'expired'               -- Time passed without action
);

-- Project sector
CREATE TYPE project_sector AS ENUM (
    'agriculture',
    'water',
    'environment',
    'livestock',
    'fisheries',
    'forestry',
    'energy',
    'infrastructure'
);

-- =============================================================================
-- WARDS TABLE (Geographic Foundation)
-- =============================================================================

CREATE TABLE wards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Identification
    code VARCHAR(20) UNIQUE,              -- Official ward code
    name VARCHAR(100) NOT NULL,

    -- Administrative hierarchy
    sub_county VARCHAR(100) NOT NULL,
    county VARCHAR(100) DEFAULT 'Nakuru',

    -- Geographic center (for distance calculations)
    center_latitude DECIMAL(10, 8),
    center_longitude DECIMAL(11, 8),

    -- Boundary (GeoJSON for polygon)
    boundary JSONB,                       -- GeoJSON polygon
    area_sq_km DECIMAL(10, 2),

    -- Population & demographics
    population INTEGER,
    households INTEGER,
    farming_households INTEGER,

    -- Agricultural profile
    primary_crops TEXT[],
    primary_livestock TEXT[],
    agro_ecological_zone VARCHAR(100),    -- 'highland', 'midland', 'lowland'

    -- Climate vulnerability
    vulnerability_score DECIMAL(3, 1),    -- 1-10 scale
    drought_risk VARCHAR(20),             -- 'low', 'moderate', 'high', 'very_high'
    flood_risk VARCHAR(20),

    -- Elevation range
    elevation_min_m INTEGER,
    elevation_max_m INTEGER,

    -- Rainfall
    annual_rainfall_mm INTEGER,
    rainfall_pattern VARCHAR(50),         -- 'bimodal', 'unimodal'

    -- Contact
    ward_administrator VARCHAR(255),
    administrator_phone VARCHAR(50),

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- COOPERATIVES TABLE
-- =============================================================================

CREATE TABLE cooperatives (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Basic info
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100) UNIQUE,
    registration_date DATE,

    -- Description
    description TEXT,
    mission TEXT,

    -- Location
    ward VARCHAR(100),
    sub_county VARCHAR(100),
    county VARCHAR(100) DEFAULT 'Nakuru',
    physical_address TEXT,
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),

    -- Contact
    phone VARCHAR(50),
    whatsapp VARCHAR(50),
    email VARCHAR(255),
    website VARCHAR(255),

    -- Leadership
    chairperson_name VARCHAR(255),
    chairperson_phone VARCHAR(50),
    secretary_name VARCHAR(255),
    secretary_phone VARCHAR(50),
    treasurer_name VARCHAR(255),

    -- Membership
    member_count INTEGER DEFAULT 0,
    male_members INTEGER DEFAULT 0,
    female_members INTEGER DEFAULT 0,
    youth_members INTEGER DEFAULT 0,       -- Under 35

    -- Focus
    primary_commodity TEXT[],              -- ['potato', 'maize', 'dairy']
    activities TEXT[],                     -- ['aggregation', 'marketing', 'input_supply']

    -- Financials
    share_capital_kes DECIMAL(15, 2),
    annual_turnover_kes DECIMAL(15, 2),

    -- Linked facilities
    owned_facility_ids UUID[],             -- Facilities owned by this cooperative

    -- Status
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,

    -- FLLoCA linkage
    flocca_partner BOOLEAN DEFAULT FALSE,
    wcpc_member BOOLEAN DEFAULT FALSE,     -- Ward Climate Change Planning Committee

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- COOPERATIVE MEMBERSHIPS
-- =============================================================================

CREATE TABLE cooperative_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Links
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,

    -- Membership details
    member_number VARCHAR(50),
    role VARCHAR(100),                     -- 'member', 'committee', 'chairperson', etc.

    -- Status
    status VARCHAR(50) DEFAULT 'active',   -- 'active', 'suspended', 'withdrawn'
    joined_at TIMESTAMPTZ DEFAULT NOW(),

    -- Shares
    shares_held INTEGER DEFAULT 0,
    share_value_kes DECIMAL(10, 2) DEFAULT 0,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, cooperative_id)
);

-- =============================================================================
-- FACILITIES TABLE
-- =============================================================================

CREATE TABLE facilities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Identification
    code VARCHAR(50) UNIQUE,               -- 'ECO-KIP-001'
    name VARCHAR(255) NOT NULL,
    type facility_type NOT NULL,

    -- Description
    description TEXT,

    -- Location
    ward VARCHAR(100),
    sub_county VARCHAR(100),
    county VARCHAR(100) DEFAULT 'Nakuru',
    physical_address TEXT,
    location_description TEXT,             -- "Behind the chief's camp"

    -- GPS coordinates (required for map)
    gps_latitude DECIMAL(10, 8) NOT NULL,
    gps_longitude DECIMAL(11, 8) NOT NULL,

    -- Plus code (for areas without clear addresses)
    plus_code VARCHAR(20),                 -- Google Plus Code

    -- Status
    status facility_status DEFAULT 'operational',

    -- Capacity (varies by type)
    capacity_value DECIMAL(10, 2),         -- Numeric capacity
    capacity_unit VARCHAR(50),             -- 'tons', 'liters', 'people', 'animals'
    current_utilization DECIMAL(10, 2),    -- Current usage

    -- Specifications (type-specific details)
    specifications JSONB,
    -- For eco_cooler: {dimensions: "16x5.5x3.2m", technology: "zero_energy", crops_supported: [...]}
    -- For water_project: {type: "borehole", depth_m: 100, yield_m3_per_hour: 5, solar: true}
    -- For extension_office: {services: [...], officers: [...]}

    -- Operating info
    operating_hours JSONB,                 -- {monday: {open: "08:00", close: "17:00"}, ...}
    is_24_hours BOOLEAN DEFAULT FALSE,

    -- Contact
    contact_name VARCHAR(255),
    contact_phone VARCHAR(50),
    contact_whatsapp VARCHAR(50),
    contact_email VARCHAR(255),

    -- Ownership
    ownership_type VARCHAR(50),            -- 'government', 'cooperative', 'private', 'community'
    owner_cooperative_id UUID REFERENCES cooperatives(id),
    owner_organization_id UUID REFERENCES organizations(id),

    -- Pricing (if applicable)
    is_free BOOLEAN DEFAULT FALSE,
    pricing_info JSONB,                    -- {storage_per_bag_per_month: 50, ...}
    accepts_mpesa BOOLEAN DEFAULT FALSE,
    mpesa_till_number VARCHAR(20),

    -- FLLoCA project linkage
    flocca_project_id UUID,                -- Will reference flocca_projects

    -- Media
    photo_urls TEXT[],

    -- Rating
    average_rating DECIMAL(3, 2),
    total_ratings INTEGER DEFAULT 0,

    -- Beneficiaries
    beneficiary_count INTEGER DEFAULT 0,

    -- Metadata
    verified BOOLEAN DEFAULT FALSE,
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key constraint after flocca_projects table is created
-- ALTER TABLE facilities ADD CONSTRAINT fk_facility_project
--     FOREIGN KEY (flocca_project_id) REFERENCES flocca_projects(id);

-- =============================================================================
-- FACILITY SERVICES
-- =============================================================================

CREATE TABLE facility_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,

    -- Service details
    name VARCHAR(255) NOT NULL,
    name_sw VARCHAR(255),
    description TEXT,
    description_sw TEXT,

    -- Pricing
    is_free BOOLEAN DEFAULT FALSE,
    price DECIMAL(10, 2),
    price_unit VARCHAR(50),                -- 'per_kg', 'per_bag', 'per_visit', 'per_month'

    -- Availability
    is_available BOOLEAN DEFAULT TRUE,
    availability_notes TEXT,

    -- Booking required?
    requires_booking BOOLEAN DEFAULT FALSE,
    advance_booking_days INTEGER,          -- How many days in advance

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- FACILITY BOOKINGS
-- =============================================================================

CREATE TABLE facility_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Booking reference
    booking_reference VARCHAR(20) UNIQUE NOT NULL,  -- 'BK-2026-000001'

    -- Links
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_id UUID REFERENCES facility_services(id),
    cooperative_id UUID REFERENCES cooperatives(id),  -- If booking on behalf of coop

    -- Booking details
    purpose TEXT,
    commodity_type VARCHAR(100),           -- 'potato', 'maize', etc.
    quantity DECIMAL(10, 2),
    quantity_unit VARCHAR(50),             -- 'kg', 'bags', 'tons'

    -- Dates
    start_date DATE NOT NULL,
    end_date DATE,                         -- For storage bookings

    -- Status
    status booking_status DEFAULT 'pending',

    -- Pricing
    quoted_price DECIMAL(10, 2),
    final_price DECIMAL(10, 2),
    deposit_paid DECIMAL(10, 2) DEFAULT 0,

    -- Payment
    payment_status VARCHAR(50) DEFAULT 'unpaid',  -- 'unpaid', 'partial', 'paid'
    payment_method VARCHAR(50),            -- 'mpesa', 'cash', 'bank'
    mpesa_receipt VARCHAR(50),

    -- Communication
    contact_phone VARCHAR(50),
    notification_preference messaging_platform DEFAULT 'whatsapp',

    -- Facility response
    responded_at TIMESTAMPTZ,
    responded_by UUID REFERENCES users(id),
    response_notes TEXT,

    -- Completion
    completed_at TIMESTAMPTZ,
    completion_notes TEXT,

    -- Rating
    user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5),
    user_feedback TEXT,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- FACILITY INVENTORY (Real-time tracking for storage facilities)
-- =============================================================================

CREATE TABLE facility_inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,

    -- Commodity
    commodity_type VARCHAR(100) NOT NULL,  -- 'potato', 'maize', 'onion'
    variety VARCHAR(100),

    -- Current stock
    current_quantity DECIMAL(10, 2) NOT NULL DEFAULT 0,
    quantity_unit VARCHAR(50) DEFAULT 'tons',

    -- Pricing (for selling stored goods)
    market_price_per_unit DECIMAL(10, 2),

    -- Last update
    last_updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_updated_by UUID REFERENCES users(id),

    UNIQUE(facility_id, commodity_type, variety)
);

-- =============================================================================
-- FLOCCA PROJECTS TABLE
-- =============================================================================

CREATE TABLE flocca_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Project identification
    project_code VARCHAR(100) UNIQUE,      -- 'CGN/FLLoCA/XXX/2024-2025'
    name VARCHAR(255) NOT NULL,

    -- Description
    description TEXT,
    objectives TEXT[],

    -- Sector & type
    sector project_sector NOT NULL,
    project_type VARCHAR(100),             -- 'storage_facility', 'water_infrastructure', etc.

    -- Location
    ward VARCHAR(100) NOT NULL,
    sub_county VARCHAR(100),
    county VARCHAR(100) DEFAULT 'Nakuru',
    location_name VARCHAR(255),            -- 'Chemare', 'Mau Summit'

    -- GPS coordinates
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),

    -- Budget
    budget_kes DECIMAL(15, 2),
    disbursed_kes DECIMAL(15, 2) DEFAULT 0,

    -- Timeline
    start_date DATE,
    end_date DATE,
    actual_completion_date DATE,

    -- Status
    status VARCHAR(50) DEFAULT 'planned',  -- 'planned', 'procurement', 'implementation', 'completed', 'operational'
    progress_percentage INTEGER DEFAULT 0,

    -- Beneficiaries
    target_beneficiaries_direct INTEGER,
    target_beneficiaries_indirect INTEGER,
    actual_beneficiaries INTEGER,

    -- Implementing entities
    implementing_agency VARCHAR(255),
    contractor_name VARCHAR(255),
    contractor_contact VARCHAR(50),

    -- Ward Climate Change Planning Committee
    wcpc_endorsed BOOLEAN DEFAULT FALSE,
    wcpc_endorsement_date DATE,

    -- Key interventions (from project documents)
    interventions JSONB,
    -- Example: [{name: "Construction of 10m³ underground tank", status: "completed"}, ...]

    -- Impact metrics
    expected_outcomes JSONB,
    -- Example: [{metric: "post_harvest_loss_reduction", target: 50, unit: "percent"}]

    -- Linked facility (if project creates a facility)
    facility_id UUID,                      -- Will be updated when facility is created

    -- Media
    photo_urls TEXT[],
    document_urls TEXT[],

    -- County liaison
    county_contact_name VARCHAR(255),
    county_contact_phone VARCHAR(50),

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Now add the foreign key constraint to facilities
ALTER TABLE facilities ADD CONSTRAINT fk_facility_flocca_project
    FOREIGN KEY (flocca_project_id) REFERENCES flocca_projects(id);

-- Link from flocca_projects to facilities
ALTER TABLE flocca_projects ADD CONSTRAINT fk_project_facility
    FOREIGN KEY (facility_id) REFERENCES facilities(id);

-- =============================================================================
-- PROJECT MILESTONES
-- =============================================================================

CREATE TABLE project_milestones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES flocca_projects(id) ON DELETE CASCADE,

    -- Milestone info
    name VARCHAR(255) NOT NULL,
    description TEXT,

    -- Ordering
    order_index INTEGER,

    -- Status
    status VARCHAR(50) DEFAULT 'pending',  -- 'pending', 'in_progress', 'completed', 'delayed'

    -- Dates
    planned_date DATE,
    actual_date DATE,

    -- Progress
    progress_percentage INTEGER DEFAULT 0,

    -- Notes
    notes TEXT,

    -- Evidence
    photo_urls TEXT[],

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- WARD CLIMATE DATA (Time-series climate information)
-- =============================================================================

CREATE TABLE ward_climate_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ward_id UUID NOT NULL REFERENCES wards(id) ON DELETE CASCADE,

    -- Time period
    year INTEGER NOT NULL,
    month INTEGER,                         -- NULL for annual data

    -- Temperature
    temp_avg DECIMAL(4, 1),
    temp_min DECIMAL(4, 1),
    temp_max DECIMAL(4, 1),

    -- Rainfall
    rainfall_mm DECIMAL(6, 1),
    rainy_days INTEGER,

    -- Drought indicators
    spi_value DECIMAL(4, 2),               -- Standardized Precipitation Index
    drought_status VARCHAR(50),            -- 'normal', 'watch', 'warning', 'emergency'

    -- Food security
    ipc_phase INTEGER,                     -- 1-5 IPC classification
    food_insecure_population INTEGER,

    -- Agricultural impact
    crop_condition VARCHAR(50),            -- 'good', 'fair', 'poor', 'critical'
    livestock_condition VARCHAR(50),

    -- Source
    data_source VARCHAR(255),

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(ward_id, year, month)
);

-- =============================================================================
-- EXTENSION OFFICERS (Enhanced from contacts)
-- =============================================================================

CREATE TABLE extension_officers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    -- Link to contacts if exists
    contact_id UUID REFERENCES contacts(id),

    -- Personal info
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    title VARCHAR(100),                    -- 'District Agricultural Officer'

    -- Contact
    phone VARCHAR(50),
    whatsapp VARCHAR(50),
    email VARCHAR(255),

    -- Assignment
    ward VARCHAR(100),
    sub_county VARCHAR(100),
    office_location TEXT,

    -- GPS of office
    office_latitude DECIMAL(10, 8),
    office_longitude DECIMAL(11, 8),

    -- Specialization
    specializations TEXT[],                -- ['maize', 'dairy', 'pest_management']

    -- Availability
    available_days TEXT[],                 -- ['monday', 'tuesday', 'wednesday', 'thursday', 'friday']
    office_hours VARCHAR(50),              -- '8:00 AM - 5:00 PM'

    -- Status
    is_active BOOLEAN DEFAULT TRUE,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- USER FACILITY FAVORITES
-- =============================================================================

CREATE TABLE user_facility_favorites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, facility_id)
);

-- =============================================================================
-- FACILITY RATINGS
-- =============================================================================

CREATE TABLE facility_ratings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    booking_id UUID REFERENCES facility_bookings(id),

    -- Rating
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    review TEXT,

    -- Aspects
    cleanliness_rating INTEGER CHECK (cleanliness_rating >= 1 AND cleanliness_rating <= 5),
    service_rating INTEGER CHECK (service_rating >= 1 AND service_rating <= 5),
    value_rating INTEGER CHECK (value_rating >= 1 AND value_rating <= 5),

    -- Visibility
    is_public BOOLEAN DEFAULT TRUE,

    -- Response from facility
    facility_response TEXT,
    responded_at TIMESTAMPTZ,

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, facility_id)
);

-- =============================================================================
-- INDEXES
-- =============================================================================

-- Wards
CREATE INDEX idx_wards_sub_county ON wards(sub_county);
CREATE INDEX idx_wards_name ON wards(name);

-- Cooperatives
CREATE INDEX idx_cooperatives_ward ON cooperatives(ward);
CREATE INDEX idx_cooperatives_commodity ON cooperatives USING GIN(primary_commodity);
CREATE INDEX idx_cooperatives_active ON cooperatives(is_active);

-- Cooperative memberships
CREATE INDEX idx_coop_memberships_user ON cooperative_memberships(user_id);
CREATE INDEX idx_coop_memberships_coop ON cooperative_memberships(cooperative_id);

-- Facilities
CREATE INDEX idx_facilities_type ON facilities(type);
CREATE INDEX idx_facilities_status ON facilities(status);
CREATE INDEX idx_facilities_ward ON facilities(ward);
CREATE INDEX idx_facilities_location ON facilities(gps_latitude, gps_longitude);
CREATE INDEX idx_facilities_cooperative ON facilities(owner_cooperative_id);

-- Facility services
CREATE INDEX idx_facility_services_facility ON facility_services(facility_id);

-- Bookings
CREATE INDEX idx_bookings_facility ON facility_bookings(facility_id);
CREATE INDEX idx_bookings_user ON facility_bookings(user_id);
CREATE INDEX idx_bookings_status ON facility_bookings(status);
CREATE INDEX idx_bookings_dates ON facility_bookings(start_date, end_date);

-- Inventory
CREATE INDEX idx_inventory_facility ON facility_inventory(facility_id);
CREATE INDEX idx_inventory_commodity ON facility_inventory(commodity_type);

-- FLLoCA projects
CREATE INDEX idx_flocca_ward ON flocca_projects(ward);
CREATE INDEX idx_flocca_sector ON flocca_projects(sector);
CREATE INDEX idx_flocca_status ON flocca_projects(status);

-- Project milestones
CREATE INDEX idx_milestones_project ON project_milestones(project_id);

-- Ward climate data
CREATE INDEX idx_ward_climate_ward ON ward_climate_data(ward_id);
CREATE INDEX idx_ward_climate_period ON ward_climate_data(year, month);

-- Extension officers
CREATE INDEX idx_extension_ward ON extension_officers(ward);
CREATE INDEX idx_extension_sub_county ON extension_officers(sub_county);

-- User favorites
CREATE INDEX idx_favorites_user ON user_facility_favorites(user_id);

-- Ratings
CREATE INDEX idx_ratings_facility ON facility_ratings(facility_id);

-- =============================================================================
-- TRIGGERS
-- =============================================================================

-- Auto-update timestamps
CREATE TRIGGER wards_updated_at BEFORE UPDATE ON wards
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER cooperatives_updated_at BEFORE UPDATE ON cooperatives
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER facilities_updated_at BEFORE UPDATE ON facilities
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER bookings_updated_at BEFORE UPDATE ON facility_bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER flocca_projects_updated_at BEFORE UPDATE ON flocca_projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER milestones_updated_at BEFORE UPDATE ON project_milestones
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER extension_officers_updated_at BEFORE UPDATE ON extension_officers
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Generate booking reference
CREATE SEQUENCE IF NOT EXISTS booking_seq START 1;

CREATE OR REPLACE FUNCTION generate_booking_reference()
RETURNS TRIGGER AS $$
BEGIN
    NEW.booking_reference = 'BK-' || TO_CHAR(NOW(), 'YYYY') || '-' ||
        LPAD(NEXTVAL('booking_seq')::TEXT, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER booking_reference BEFORE INSERT ON facility_bookings
    FOR EACH ROW EXECUTE FUNCTION generate_booking_reference();

-- Update facility rating average
CREATE OR REPLACE FUNCTION update_facility_rating()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE facilities SET
        average_rating = (
            SELECT AVG(rating)::DECIMAL(3,2) FROM facility_ratings WHERE facility_id = NEW.facility_id
        ),
        total_ratings = (
            SELECT COUNT(*) FROM facility_ratings WHERE facility_id = NEW.facility_id
        )
    WHERE id = NEW.facility_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER facility_rating_update AFTER INSERT OR UPDATE ON facility_ratings
    FOR EACH ROW EXECUTE FUNCTION update_facility_rating();

-- Update cooperative member count
CREATE OR REPLACE FUNCTION update_cooperative_member_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE cooperatives SET member_count = member_count + 1 WHERE id = NEW.cooperative_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE cooperatives SET member_count = member_count - 1 WHERE id = OLD.cooperative_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cooperative_member_count AFTER INSERT OR DELETE ON cooperative_memberships
    FOR EACH ROW EXECUTE FUNCTION update_cooperative_member_count();

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Find facilities within radius (in km)
CREATE OR REPLACE FUNCTION find_facilities_nearby(
    p_latitude DECIMAL(10, 8),
    p_longitude DECIMAL(11, 8),
    p_radius_km DECIMAL(10, 2) DEFAULT 10,
    p_type facility_type DEFAULT NULL
)
RETURNS TABLE (
    id UUID,
    name VARCHAR(255),
    type facility_type,
    distance_km DECIMAL(10, 2),
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),
    status facility_status,
    ward VARCHAR(100)
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        f.id,
        f.name,
        f.type,
        (6371 * ACOS(
            COS(RADIANS(p_latitude)) * COS(RADIANS(f.gps_latitude)) *
            COS(RADIANS(f.gps_longitude) - RADIANS(p_longitude)) +
            SIN(RADIANS(p_latitude)) * SIN(RADIANS(f.gps_latitude))
        ))::DECIMAL(10, 2) AS distance_km,
        f.gps_latitude,
        f.gps_longitude,
        f.status,
        f.ward
    FROM facilities f
    WHERE
        f.status = 'operational'
        AND (p_type IS NULL OR f.type = p_type)
        AND (6371 * ACOS(
            COS(RADIANS(p_latitude)) * COS(RADIANS(f.gps_latitude)) *
            COS(RADIANS(f.gps_longitude) - RADIANS(p_longitude)) +
            SIN(RADIANS(p_latitude)) * SIN(RADIANS(f.gps_latitude))
        )) <= p_radius_km
    ORDER BY distance_km;
END;
$$ LANGUAGE plpgsql;

-- Get facility availability
CREATE OR REPLACE FUNCTION get_facility_availability(p_facility_id UUID)
RETURNS TABLE (
    facility_id UUID,
    facility_name VARCHAR(255),
    capacity_value DECIMAL(10, 2),
    capacity_unit VARCHAR(50),
    current_utilization DECIMAL(10, 2),
    available_capacity DECIMAL(10, 2),
    utilization_percentage DECIMAL(5, 2)
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        f.id,
        f.name,
        f.capacity_value,
        f.capacity_unit,
        f.current_utilization,
        (f.capacity_value - COALESCE(f.current_utilization, 0))::DECIMAL(10, 2),
        CASE
            WHEN f.capacity_value > 0 THEN
                ((COALESCE(f.current_utilization, 0) / f.capacity_value) * 100)::DECIMAL(5, 2)
            ELSE 0
        END
    FROM facilities f
    WHERE f.id = p_facility_id;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- ROW LEVEL SECURITY
-- =============================================================================

ALTER TABLE cooperative_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE facility_bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE facility_ratings ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_facility_favorites ENABLE ROW LEVEL SECURITY;

-- Users can see their own cooperative memberships
CREATE POLICY coop_memberships_own ON cooperative_memberships
    FOR ALL USING (user_id = auth.uid());

-- Users can see their own bookings
CREATE POLICY bookings_own ON facility_bookings
    FOR ALL USING (user_id = auth.uid());

-- Users can see their own ratings
CREATE POLICY ratings_own ON facility_ratings
    FOR ALL USING (user_id = auth.uid());

-- Users can see their own favorites
CREATE POLICY favorites_own ON user_facility_favorites
    FOR ALL USING (user_id = auth.uid());

-- =============================================================================
-- VIEWS
-- =============================================================================

-- Facility summary view
CREATE VIEW facility_summary AS
SELECT
    f.id,
    f.code,
    f.name,
    f.type,
    f.status,
    f.ward,
    f.sub_county,
    f.gps_latitude,
    f.gps_longitude,
    f.capacity_value,
    f.capacity_unit,
    f.current_utilization,
    CASE
        WHEN f.capacity_value > 0 THEN
            ((COALESCE(f.current_utilization, 0) / f.capacity_value) * 100)::DECIMAL(5, 2)
        ELSE 0
    END as utilization_percentage,
    f.average_rating,
    f.total_ratings,
    f.contact_phone,
    f.is_free,
    c.name as cooperative_name,
    p.name as flocca_project_name
FROM facilities f
LEFT JOIN cooperatives c ON f.owner_cooperative_id = c.id
LEFT JOIN flocca_projects p ON f.flocca_project_id = p.id;

-- FLLoCA project dashboard view
CREATE VIEW flocca_dashboard AS
SELECT
    p.ward,
    p.sub_county,
    COUNT(*) as total_projects,
    SUM(p.budget_kes) as total_budget,
    SUM(p.disbursed_kes) as total_disbursed,
    AVG(p.progress_percentage) as avg_progress,
    SUM(p.target_beneficiaries_direct) as total_direct_beneficiaries,
    COUNT(*) FILTER (WHERE p.status = 'completed') as completed_projects,
    COUNT(*) FILTER (WHERE p.status = 'implementation') as ongoing_projects
FROM flocca_projects p
GROUP BY p.ward, p.sub_county;

COMMIT;
