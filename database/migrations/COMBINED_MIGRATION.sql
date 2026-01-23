-- =============================================================================
-- SHAMBASMART COMBINED MIGRATION
-- Generated: 2026-01-23T17:24:59.196Z
-- Run this in Supabase Dashboard SQL Editor
-- =============================================================================

-- ============ 001_community_facilities.sql ============

-- =============================================================================
-- SHAMBASMART COMMUNITY FACILITIES & FLOCCA INTEGRATION
-- =============================================================================
-- Migration: 001_community_facilities.sql
-- Purpose: Add tables for community facilities, cooperatives, FLLoCA projects
-- Author: ShambaSmart Team
-- Date: January 2026
-- =============================================================================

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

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
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    facility_id UUID NOT NULL REFERENCES facilities(id) ON DELETE CASCADE,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, facility_id)
);

-- =============================================================================
-- FACILITY RATINGS
-- =============================================================================

CREATE TABLE facility_ratings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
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


-- ============ 002_seed_facilities_data.sql ============

-- =============================================================================
-- SHAMBASMART SEED DATA - NAKURU FACILITIES & FLOCCA PROJECTS
-- =============================================================================
-- Migration: 002_seed_facilities_data.sql
-- Purpose: Populate initial data from collected documents
-- Sources: FLLoCA project briefs, extension services data, Kiptororo Eco-Cooler
-- Date: January 2026
-- =============================================================================

BEGIN;

-- =============================================================================
-- NAKURU COUNTY WARDS
-- =============================================================================

INSERT INTO wards (code, name, sub_county, county, primary_crops, primary_livestock, agro_ecological_zone, vulnerability_score, drought_risk) VALUES
-- Kuresoi North Sub-County
('KN-KIP', 'Kiptororo', 'Kuresoi North', 'Nakuru', ARRAY['potato', 'maize', 'beans'], ARRAY['dairy', 'sheep'], 'highland', 7.2, 'moderate'),
('KN-KAM', 'Kamara', 'Kuresoi North', 'Nakuru', ARRAY['maize', 'wheat', 'dairy'], ARRAY['dairy', 'sheep'], 'highland', 6.8, 'moderate'),
('KN-NYO', 'Nyota', 'Kuresoi North', 'Nakuru', ARRAY['maize', 'potato'], ARRAY['dairy'], 'highland', 6.5, 'moderate'),
('KN-KIP2', 'Kiptagich', 'Kuresoi North', 'Nakuru', ARRAY['maize', 'beans', 'potato'], ARRAY['dairy', 'sheep'], 'highland', 7.0, 'high'),

-- Kuresoi South Sub-County
('KS-KER', 'Keringet', 'Kuresoi South', 'Nakuru', ARRAY['maize', 'beans'], ARRAY['dairy'], 'highland', 6.9, 'moderate'),
('KS-OLE', 'Olenguruone', 'Kuresoi South', 'Nakuru', ARRAY['maize', 'potato', 'tea'], ARRAY['dairy'], 'highland', 6.4, 'moderate'),

-- Molo Sub-County
('ML-MOL', 'Molo', 'Molo', 'Nakuru', ARRAY['maize', 'potato', 'wheat'], ARRAY['dairy', 'sheep'], 'highland', 5.8, 'low'),
('ML-UND', 'Undi', 'Molo', 'Nakuru', ARRAY['potato', 'maize'], ARRAY['dairy'], 'highland', 6.2, 'moderate'),

-- Njoro Sub-County
('NJ-NJO', 'Njoro', 'Njoro', 'Nakuru', ARRAY['maize', 'wheat', 'beans'], ARRAY['dairy'], 'highland', 5.5, 'low'),
('NJ-MAU', 'Mau Narok', 'Njoro', 'Nakuru', ARRAY['maize', 'beans'], ARRAY['dairy', 'sheep'], 'highland', 6.0, 'moderate'),

-- Naivasha Sub-County
('NV-NAI', 'Naivasha', 'Naivasha', 'Nakuru', ARRAY['flowers', 'vegetables', 'dairy'], ARRAY['dairy', 'goats'], 'midland', 7.5, 'high'),
('NV-GIL', 'Gilgil', 'Gilgil', 'Nakuru', ARRAY['vegetables', 'dairy'], ARRAY['dairy', 'goats'], 'midland', 7.0, 'high'),
('NV-HEL', 'Hell''s Gate', 'Naivasha', 'Nakuru', ARRAY['vegetables', 'flowers'], ARRAY['goats'], 'lowland', 8.0, 'very_high'),

-- Nakuru Town Sub-Counties
('NT-BIA', 'Biashara', 'Nakuru Town East', 'Nakuru', ARRAY['urban_agriculture'], ARRAY['poultry'], 'midland', 4.0, 'low'),
('NT-SHA', 'Shabab', 'Nakuru Town West', 'Nakuru', ARRAY['urban_agriculture'], ARRAY['poultry'], 'midland', 4.2, 'low'),

-- Bahati/Nakuru North
('BH-BAH', 'Bahati', 'Nakuru North', 'Nakuru', ARRAY['maize', 'beans', 'vegetables'], ARRAY['dairy', 'poultry'], 'highland', 5.6, 'low'),

-- Rongai Sub-County
('RG-RON', 'Rongai', 'Rongai', 'Nakuru', ARRAY['maize', 'beans'], ARRAY['dairy', 'sheep'], 'highland', 6.3, 'moderate'),
('RG-SOL', 'Solai', 'Rongai', 'Nakuru', ARRAY['maize', 'beans'], ARRAY['dairy'], 'highland', 6.8, 'moderate'),

-- Subukia Sub-County
('SB-SUB', 'Subukia', 'Subukia', 'Nakuru', ARRAY['maize', 'vegetables', 'dairy'], ARRAY['dairy'], 'highland', 5.4, 'low'),

-- Sirikwa area (mentioned in FLLoCA projects)
('SI-SIR', 'Sirikwa', 'Kuresoi North', 'Nakuru', ARRAY['maize', 'potato', 'beans'], ARRAY['dairy', 'sheep'], 'highland', 6.7, 'moderate');

-- =============================================================================
-- FLOCCA PROJECTS (From Kuresoi Documents)
-- =============================================================================

-- Kiptororo Potato Eco-Cooler Plant
INSERT INTO flocca_projects (
    project_code, name, description, sector, project_type,
    ward, sub_county, location_name,
    gps_latitude, gps_longitude,
    budget_kes, status, progress_percentage,
    target_beneficiaries_direct, target_beneficiaries_indirect,
    wcpc_endorsed,
    interventions, expected_outcomes
) VALUES (
    'CGN/FLLoCA/AGR/2024-2025/KIP001',
    'Kiptororo Potato Eco-Cooler Plant',
    'Establishment of a 50-ton zero-energy potato storage facility to reduce post-harvest losses and enhance market competitiveness for smallholder farmers in Kiptororo Ward.',
    'agriculture',
    'storage_facility',
    'Kiptororo',
    'Kuresoi North',
    'Chemare',
    -0.38, 35.65,  -- Approximate coordinates for Chemare area
    NULL,  -- Budget not specified in document
    'operational',
    100,
    1000,
    5000,
    TRUE,
    '[
        {"name": "Construction of 50-ton zero-energy storage facility", "status": "completed"},
        {"name": "Establishment of Potato Farmers Cooperative Society", "status": "completed"},
        {"name": "Training on storage best practices", "status": "completed"}
    ]'::JSONB,
    '[
        {"metric": "post_harvest_loss_reduction", "target": 50, "unit": "percent"},
        {"metric": "storage_duration_months", "target": 6, "unit": "months"},
        {"metric": "farmer_income_increase", "target": 30, "unit": "percent"}
    ]'::JSONB
);

-- Kiboko Spring and Dam Restoration Project
INSERT INTO flocca_projects (
    project_code, name, description, sector, project_type,
    ward, sub_county, location_name,
    gps_latitude, gps_longitude,
    budget_kes, start_date, end_date, status, progress_percentage,
    target_beneficiaries_direct, target_beneficiaries_indirect,
    wcpc_endorsed,
    interventions, expected_outcomes
) VALUES (
    'CGN/FLLoCA/WEECCNR/ONT/025/2023-2024',
    'Kiboko Spring and Dam Restoration Project',
    'Construction of water infrastructure and riparian restoration at Mau Summit to secure climate-resilient water supply for drought-prone communities.',
    'water',
    'water_infrastructure',
    'Kamara',
    'Kuresoi North',
    'Mau Summit, Sarambei Sub-Location',
    -0.163431, 35.684311,  -- From document: 0°9'48.35"S, 35°41'3.52"E
    5389319.00,
    '2025-06-10',
    '2025-12-10',
    'under_construction',
    40,
    5000,
    10000,
    TRUE,
    '[
        {"name": "Construction of 10m³ underground water storage tank", "status": "in_progress"},
        {"name": "Construction of water kiosk", "status": "planned"},
        {"name": "Equipping and solarization of water infrastructure", "status": "planned"},
        {"name": "Rehabilitation of existing water trough", "status": "planned"},
        {"name": "Riparian restoration and conservation of Kiboko Spring catchment", "status": "in_progress"}
    ]'::JSONB,
    '[
        {"metric": "population_with_water_access", "target": 5000, "unit": "people"},
        {"metric": "ecosystem_restoration", "target": 1, "unit": "spring_catchment"}
    ]'::JSONB
);

-- Kapselele Spring Rehabilitation Project
INSERT INTO flocca_projects (
    project_code, name, description, sector, project_type,
    ward, sub_county, location_name,
    gps_latitude, gps_longitude,
    budget_kes, start_date, end_date, status, progress_percentage,
    target_beneficiaries_direct, target_beneficiaries_indirect,
    wcpc_endorsed,
    interventions
) VALUES (
    'CGN/FLLoCA/WEECCNR/ONT/001/2023-2024',
    'Kapselele Spring Rehabilitation Project',
    'Spring protection, retention wall construction, and bamboo planting for catchment stabilization in Kiptagich area.',
    'environment',
    'water_infrastructure',
    'Kiptagich',
    'Kuresoi North',
    'Kiptagich Area',
    -0.573411, 35.614500,  -- From document: 0°34'24.28"S, 35°36'52.20"E
    3935537.04,
    '2025-11-03',
    '2025-11-09',
    'implementation',
    60,
    1000,
    3000,
    TRUE,
    '[
        {"name": "Spring protection and fencing", "status": "completed"},
        {"name": "Construction of retention wall", "status": "in_progress"},
        {"name": "Controlled water abstraction and solarization", "status": "planned"},
        {"name": "Construction of water kiosk", "status": "planned"},
        {"name": "Laying of ~2km pipeline from Kiptagich Water Project to Kiptagich Centre", "status": "planned"},
        {"name": "Bamboo tree growing for catchment stabilization", "status": "in_progress"}
    ]'::JSONB
);

-- Chebaraa Borehole Solarization Project
INSERT INTO flocca_projects (
    project_code, name, description, sector, project_type,
    ward, sub_county, location_name,
    gps_latitude, gps_longitude,
    budget_kes, start_date, end_date, status, progress_percentage,
    target_beneficiaries_direct,
    wcpc_endorsed,
    interventions
) VALUES (
    'CGN/FLLoCA/WEECCNR/ONT/008/2023-2024',
    'Chebaraa Borehole Solarization and Water Distribution Project',
    'Solarization of historical 1950s borehole with 6km pipeline extension to serve multiple underserved villages.',
    'water',
    'water_infrastructure',
    'Keringet',
    'Kuresoi South',
    'Chebaraa Location',
    -0.466333, 35.691361,  -- From document: 0°28'1.20"S, 35°41'28.90"E
    4000780.00,
    '2025-11-03',
    '2025-11-09',
    'implementation',
    50,
    2000,
    TRUE,
    '[
        {"name": "Solarization of Chebaraa Borehole", "status": "in_progress"},
        {"name": "Laying of 6km water distribution pipeline", "status": "in_progress"},
        {"name": "Extension of supply to Sororik, Obosi, Sachangwan, and Maziwa villages", "status": "planned"},
        {"name": "Fencing of borehole", "status": "completed"},
        {"name": "Tree growing in 5 schools", "status": "in_progress"}
    ]'::JSONB
);

-- Agricultural Aggregation Centre - Sirikwa
INSERT INTO flocca_projects (
    project_code, name, description, sector, project_type,
    ward, sub_county, location_name,
    gps_latitude, gps_longitude,
    budget_kes, status, progress_percentage,
    target_beneficiaries_direct,
    wcpc_endorsed,
    interventions, expected_outcomes
) VALUES (
    'CGN/FLLoCA/WEECCNR/ONT/021/2023-2024',
    'Agricultural Aggregation Centre - Baringo Farm',
    'Establishment of agricultural aggregation and storage facility to reduce post-harvest losses and improve market access for smallholder farmers.',
    'agriculture',
    'aggregation_center',
    'Sirikwa',
    'Kuresoi North',
    'Baringo Farm',
    -0.296831, 35.647311,  -- From document: 0°17'48.59"S, 35°38'50.32"E
    7896437.86,
    'operational',
    100,
    500,
    TRUE,
    '[
        {"name": "Establishment of agricultural aggregation and storage facility", "status": "completed"},
        {"name": "Storage space for farm inputs (fertilizers and certified seeds)", "status": "completed"},
        {"name": "Support infrastructure for post-harvest handling", "status": "completed"}
    ]'::JSONB,
    '[
        {"metric": "post_harvest_loss_reduction", "target": 40, "unit": "percent"},
        {"metric": "farmer_market_access_improvement", "target": 60, "unit": "percent"}
    ]'::JSONB
);

-- =============================================================================
-- COOPERATIVES
-- =============================================================================

INSERT INTO cooperatives (
    name, registration_number, description,
    ward, sub_county,
    primary_commodity, activities,
    member_count, flocca_partner, wcpc_member,
    is_active, is_verified
) VALUES
(
    'Kiptororo Potato Farmers Cooperative Society',
    'KN/CS/001/2024',
    'Community-owned cooperative managing the Kiptororo Eco-Cooler storage facility for potato farmers.',
    'Kiptororo',
    'Kuresoi North',
    ARRAY['potato', 'maize', 'onion'],
    ARRAY['storage', 'collective_marketing', 'input_supply', 'training'],
    1000,
    TRUE,
    TRUE,
    TRUE,
    TRUE
),
(
    'Sirikwa Farmers Cooperative',
    'KN/CS/002/2024',
    'Agricultural cooperative managing the Sirikwa Aggregation Centre for smallholder farmers.',
    'Sirikwa',
    'Kuresoi North',
    ARRAY['maize', 'beans', 'potato'],
    ARRAY['aggregation', 'storage', 'marketing'],
    500,
    TRUE,
    TRUE,
    TRUE,
    TRUE
),
(
    'Kamara Water Users Association',
    'KN/WUA/001/2024',
    'Community water management group benefiting from Kiboko Spring restoration project.',
    'Kamara',
    'Kuresoi North',
    ARRAY[]::TEXT[],
    ARRAY['water_management', 'conservation'],
    200,
    TRUE,
    TRUE,
    TRUE,
    TRUE
);

-- =============================================================================
-- FACILITIES
-- =============================================================================

-- Kiptororo Eco-Cooler (Storage Facility)
INSERT INTO facilities (
    code, name, type, description,
    ward, sub_county, physical_address, location_description,
    gps_latitude, gps_longitude,
    status, capacity_value, capacity_unit, current_utilization,
    specifications, operating_hours,
    contact_name, contact_phone,
    ownership_type,
    is_free, pricing_info, accepts_mpesa,
    beneficiary_count, verified
) VALUES (
    'ECO-KIP-001',
    'Kiptororo Potato Eco-Cooler Plant',
    'eco_cooler',
    'A 50-ton zero-energy potato storage facility using natural ventilation and insulation to maintain cool temperatures without electricity. Reduces post-harvest losses by up to 50% and enables farmers to store produce for up to 6 months.',
    'Kiptororo',
    'Kuresoi North',
    'Chemare, Kiptororo Ward',
    'Located at Chemare trading center, accessible via the main Kuresoi-Kiptororo road',
    -0.38, 35.65,
    'operational',
    50.00, 'tons', 35.00,
    '{
        "dimensions": "16 x 5.5 x 3.2 meters",
        "technology": "zero_energy",
        "ventilation": "natural_night_air_cooling",
        "insulation": "sandwich_panels",
        "crops_supported": ["potato", "maize", "onion"],
        "storage_method": {
            "potato": "crates",
            "maize": "ventilated_bags"
        },
        "assembly_time": "1 week",
        "shipping": "20-foot container"
    }'::JSONB,
    '{
        "monday": {"open": "06:00", "close": "18:00"},
        "tuesday": {"open": "06:00", "close": "18:00"},
        "wednesday": {"open": "06:00", "close": "18:00"},
        "thursday": {"open": "06:00", "close": "18:00"},
        "friday": {"open": "06:00", "close": "18:00"},
        "saturday": {"open": "06:00", "close": "14:00"},
        "sunday": "closed"
    }'::JSONB,
    'Kiptororo Potato Cooperative Chairperson',
    '+254 700 000 001',
    'cooperative',
    FALSE,
    '{
        "storage_per_bag_per_month_kes": 50,
        "membership_fee_kes": 500,
        "annual_subscription_kes": 200
    }'::JSONB,
    TRUE,
    1000,
    TRUE
);

-- Sirikwa Aggregation Centre
INSERT INTO facilities (
    code, name, type, description,
    ward, sub_county, location_description,
    gps_latitude, gps_longitude,
    status, capacity_value, capacity_unit, current_utilization,
    specifications,
    contact_name, contact_phone,
    ownership_type,
    is_free, pricing_info,
    beneficiary_count, verified
) VALUES (
    'AGG-SIR-001',
    'Sirikwa Agricultural Aggregation Centre',
    'aggregation_center',
    'Agricultural aggregation and storage facility for farm inputs and produce handling. Supports smallholder farmers with storage and market access.',
    'Sirikwa',
    'Kuresoi North',
    'Baringo Farm area, Sirikwa Ward',
    -0.296831, 35.647311,
    'operational',
    30.00, 'tons', 18.00,
    '{
        "services": ["produce_aggregation", "sorting", "grading", "input_storage"],
        "input_types_stored": ["fertilizers", "certified_seeds"],
        "produce_handled": ["maize", "beans", "potato"]
    }'::JSONB,
    'Sirikwa Cooperative Secretary',
    '+254 700 000 002',
    'cooperative',
    FALSE,
    '{
        "aggregation_fee_per_kg_kes": 2,
        "storage_per_bag_per_month_kes": 30
    }'::JSONB,
    500,
    TRUE
);

-- Kiboko Water Point
INSERT INTO facilities (
    code, name, type, description,
    ward, sub_county, location_description,
    gps_latitude, gps_longitude,
    status, capacity_value, capacity_unit,
    specifications,
    contact_name,
    ownership_type,
    is_free,
    beneficiary_count
) VALUES (
    'WTR-KAM-001',
    'Kiboko Spring Water Kiosk',
    'water_project',
    'Solar-powered water kiosk with 10m³ underground storage tank, serving Mau Summit community and downstream areas in Baringo County.',
    'Kamara',
    'Kuresoi North',
    'Mau Summit, Sarambei Sub-Location near Kiboko Spring',
    -0.163431, 35.684311,
    'under_construction',
    10.00, 'm3_per_day', 0,
    '{
        "type": "spring_fed_kiosk",
        "storage_capacity_m3": 10,
        "solar_powered": true,
        "components": ["underground_tank", "water_kiosk", "cattle_trough"],
        "catchment_protected": true
    }'::JSONB,
    'Kamara Water Users Association',
    'community',
    TRUE,
    5000
);

-- Kapselele Spring Water Point
INSERT INTO facilities (
    code, name, type, description,
    ward, sub_county, location_description,
    gps_latitude, gps_longitude,
    status, capacity_value, capacity_unit,
    specifications,
    ownership_type,
    is_free,
    beneficiary_count
) VALUES (
    'WTR-KPT-001',
    'Kapselele Spring Water System',
    'water_project',
    'Rehabilitated spring with retention wall, 2km pipeline to Kiptagich Centre, and bamboo catchment stabilization.',
    'Kiptagich',
    'Kuresoi North',
    'Kiptagich Area, near the main trading center',
    -0.573411, 35.614500,
    'under_construction',
    5.00, 'm3_per_day', 0,
    '{
        "type": "spring_rehabilitation",
        "pipeline_length_km": 2,
        "solar_powered": true,
        "catchment_restoration": "bamboo_planting"
    }'::JSONB,
    'community',
    TRUE,
    1000
);

-- Chebaraa Borehole
INSERT INTO facilities (
    code, name, type, description,
    ward, sub_county, location_description,
    gps_latitude, gps_longitude,
    status, capacity_value, capacity_unit,
    specifications,
    ownership_type,
    is_free,
    beneficiary_count
) VALUES (
    'WTR-KER-001',
    'Chebaraa Borehole Water System',
    'water_project',
    'Solarized 1950s borehole with 6km distribution pipeline serving Sororik, Obosi, Sachangwan, and Maziwa villages.',
    'Keringet',
    'Kuresoi South',
    'Chebaraa Location, historical borehole site',
    -0.466333, 35.691361,
    'under_construction',
    8.00, 'm3_per_hour', 0,
    '{
        "type": "borehole",
        "established_year": 1950,
        "solar_powered": true,
        "pipeline_length_km": 6,
        "villages_served": ["Sororik", "Obosi", "Sachangwan", "Maziwa"],
        "school_tree_planting": 5
    }'::JSONB,
    'community',
    TRUE,
    2000
);

-- =============================================================================
-- EXTENSION OFFICERS (From extension services data)
-- =============================================================================

INSERT INTO extension_officers (
    first_name, last_name, title,
    phone, email,
    sub_county, office_location,
    specializations, is_active
) VALUES
(
    'Kirui', 'Muthoni', 'District Agricultural Officer',
    '+254 722 285086', 'daonjoro@yahoo.com',
    'Njoro', 'P.O Box 613, 20107 Njoro',
    ARRAY['crop_production', 'extension_services', 'farmer_training'],
    TRUE
),
(
    'Mutuku Daniel', 'Makau', 'District Agricultural Officer',
    '+254 725 016713', NULL,
    'Gilgil', 'Gilgil Town',
    ARRAY['crop_production', 'livestock', 'extension_services'],
    TRUE
),
(
    'Muiruri', 'Kenneth', 'District Agricultural Officer',
    NULL, NULL,
    'Subukia', 'Subukia Town',
    ARRAY['crop_production', 'vegetables', 'extension_services'],
    TRUE
),
(
    'Githiri Charles', 'Kariuki', 'District Agricultural Officer',
    '+254 720 350435', 'daorongai@yahoo.com',
    'Rongai', 'P.O Box 190, 20108 Rongai',
    ARRAY['crop_production', 'dairy', 'extension_services'],
    TRUE
),
(
    'Ooko', 'Philgona', 'District Agricultural Officer',
    '+254 722 705439', 'kilimonkrnorth@yahoo.com',
    'Nakuru North', 'P.O. Box 21, 20113 Bahati',
    ARRAY['crop_production', 'vegetables', 'extension_services'],
    TRUE
);

-- =============================================================================
-- FACILITY SERVICES
-- =============================================================================

-- Services for Kiptororo Eco-Cooler
INSERT INTO facility_services (facility_id, name, name_sw, description, is_free, price, price_unit, requires_booking, advance_booking_days)
SELECT
    f.id,
    'Potato Storage',
    'Kuhifadhi Viazi',
    'Long-term storage of potatoes in ventilated crates to prevent sprouting and rotting. Up to 6 months storage.',
    FALSE,
    50.00,
    'per_bag_per_month',
    TRUE,
    2
FROM facilities f WHERE f.code = 'ECO-KIP-001';

INSERT INTO facility_services (facility_id, name, name_sw, description, is_free, price, price_unit, requires_booking)
SELECT
    f.id,
    'Maize Storage',
    'Kuhifadhi Mahindi',
    'Dry storage of maize in ventilated bags to maintain quality and prevent pest damage.',
    FALSE,
    30.00,
    'per_bag_per_month',
    TRUE
FROM facilities f WHERE f.code = 'ECO-KIP-001';

INSERT INTO facility_services (facility_id, name, name_sw, description, is_free, requires_booking)
SELECT
    f.id,
    'Storage Training',
    'Mafunzo ya Kuhifadhi',
    'Training on best practices for post-harvest handling and storage techniques.',
    TRUE,
    FALSE
FROM facilities f WHERE f.code = 'ECO-KIP-001';

-- Services for Sirikwa Aggregation Centre
INSERT INTO facility_services (facility_id, name, description, is_free, price, price_unit, requires_booking)
SELECT
    f.id,
    'Produce Aggregation',
    'Collection and aggregation of farm produce for collective marketing.',
    FALSE,
    2.00,
    'per_kg',
    FALSE
FROM facilities f WHERE f.code = 'AGG-SIR-001';

INSERT INTO facility_services (facility_id, name, description, is_free, price, price_unit, requires_booking)
SELECT
    f.id,
    'Sorting and Grading',
    'Professional sorting and grading of produce to meet market standards.',
    FALSE,
    5.00,
    'per_bag',
    FALSE
FROM facilities f WHERE f.code = 'AGG-SIR-001';

INSERT INTO facility_services (facility_id, name, description, is_free, price, price_unit, requires_booking)
SELECT
    f.id,
    'Input Storage',
    'Secure storage for fertilizers and certified seeds.',
    FALSE,
    30.00,
    'per_bag_per_month',
    TRUE
FROM facilities f WHERE f.code = 'AGG-SIR-001';

-- =============================================================================
-- FACILITY INVENTORY (Current stock at eco-cooler)
-- =============================================================================

INSERT INTO facility_inventory (facility_id, commodity_type, variety, current_quantity, quantity_unit, market_price_per_unit)
SELECT
    f.id,
    'potato',
    'Shangi',
    30.00,
    'tons',
    4500.00  -- KES per 90kg bag
FROM facilities f WHERE f.code = 'ECO-KIP-001';

INSERT INTO facility_inventory (facility_id, commodity_type, variety, current_quantity, quantity_unit, market_price_per_unit)
SELECT
    f.id,
    'maize',
    'H614',
    5.00,
    'tons',
    3800.00  -- KES per 90kg bag
FROM facilities f WHERE f.code = 'ECO-KIP-001';

-- =============================================================================
-- LINK FACILITIES TO FLOCCA PROJECTS
-- =============================================================================

-- Link Eco-Cooler to its FLLoCA project
UPDATE facilities f
SET flocca_project_id = (
    SELECT id FROM flocca_projects WHERE project_code = 'CGN/FLLoCA/AGR/2024-2025/KIP001'
)
WHERE f.code = 'ECO-KIP-001';

-- Link Sirikwa Aggregation Centre to its FLLoCA project
UPDATE facilities f
SET flocca_project_id = (
    SELECT id FROM flocca_projects WHERE project_code = 'CGN/FLLoCA/WEECCNR/ONT/021/2023-2024'
)
WHERE f.code = 'AGG-SIR-001';

-- Link Kiboko Water Point to its FLLoCA project
UPDATE facilities f
SET flocca_project_id = (
    SELECT id FROM flocca_projects WHERE project_code = 'CGN/FLLoCA/WEECCNR/ONT/025/2023-2024'
)
WHERE f.code = 'WTR-KAM-001';

-- Link Kapselele Spring to its FLLoCA project
UPDATE facilities f
SET flocca_project_id = (
    SELECT id FROM flocca_projects WHERE project_code = 'CGN/FLLoCA/WEECCNR/ONT/001/2023-2024'
)
WHERE f.code = 'WTR-KPT-001';

-- Link Chebaraa Borehole to its FLLoCA project
UPDATE facilities f
SET flocca_project_id = (
    SELECT id FROM flocca_projects WHERE project_code = 'CGN/FLLoCA/WEECCNR/ONT/008/2023-2024'
)
WHERE f.code = 'WTR-KER-001';

-- Update FLLoCA projects with facility IDs
UPDATE flocca_projects p
SET facility_id = (SELECT id FROM facilities WHERE code = 'ECO-KIP-001')
WHERE p.project_code = 'CGN/FLLoCA/AGR/2024-2025/KIP001';

UPDATE flocca_projects p
SET facility_id = (SELECT id FROM facilities WHERE code = 'AGG-SIR-001')
WHERE p.project_code = 'CGN/FLLoCA/WEECCNR/ONT/021/2023-2024';

-- =============================================================================
-- LINK COOPERATIVES TO FACILITIES
-- =============================================================================

-- Link Kiptororo Cooperative to Eco-Cooler
UPDATE facilities f
SET owner_cooperative_id = (
    SELECT id FROM cooperatives WHERE name = 'Kiptororo Potato Farmers Cooperative Society'
)
WHERE f.code = 'ECO-KIP-001';

-- Link Sirikwa Cooperative to Aggregation Centre
UPDATE facilities f
SET owner_cooperative_id = (
    SELECT id FROM cooperatives WHERE name = 'Sirikwa Farmers Cooperative'
)
WHERE f.code = 'AGG-SIR-001';

-- Update cooperative owned_facility_ids
UPDATE cooperatives c
SET owned_facility_ids = ARRAY(
    SELECT f.id FROM facilities f WHERE f.owner_cooperative_id = c.id
);

COMMIT;


