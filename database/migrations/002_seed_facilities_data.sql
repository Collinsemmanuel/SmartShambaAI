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
    10.00, 'm3_per_day',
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
    5.00, 'm3_per_day',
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
    8.00, 'm3_per_hour',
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
