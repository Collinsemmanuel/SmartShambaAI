-- =====================================================
-- ShambaSmart: Seed Cooperatives and Additional Facilities
-- Created: 2026-01-24
-- =====================================================

-- =====================================================
-- COOPERATIVES DATA
-- =====================================================

INSERT INTO cooperatives (
  id, name, registration_number, description, ward, sub_county, county,
  phone, whatsapp, email, chairperson_name, chairperson_phone,
  member_count, male_members, female_members, youth_members,
  primary_commodity, activities, is_active, flocca_partner
) VALUES
-- Kiptororo Potato Farmers Cooperative
(
  'd06e6545-8209-49b4-aba3-1e81ca500ce8',
  'Kiptororo Potato Farmers Cooperative Society',
  'CS/2019/0234',
  'A farmer cooperative focused on potato production, storage, and marketing. Manages the Kiptororo Eco-Cooler facility for post-harvest storage.',
  'Kiptororo', 'Kuresoi North', 'Nakuru',
  '+254712345001', '+254712345001', 'kiptororo.coop@gmail.com',
  'James Kipkoech', '+254712345002',
  320, 180, 110, 30,
  ARRAY['potatoes', 'maize', 'beans'],
  ARRAY['Collective marketing', 'Cold storage management', 'Training on post-harvest handling', 'Bulk input purchasing', 'Credit facilitation'],
  true, true
),

-- Sirikwa Agricultural Cooperative
(
  '2624c781-081f-4058-8abd-a800e523e422',
  'Sirikwa Agricultural Cooperative Society',
  'CS/2020/0156',
  'Multi-purpose agricultural cooperative supporting smallholder farmers with aggregation, storage, and market linkages.',
  'Sirikwa', 'Kuresoi North', 'Nakuru',
  '+254712345003', '+254712345003', 'sirikwa.agri@gmail.com',
  'Mary Chebet', '+254712345004',
  250, 140, 85, 25,
  ARRAY['maize', 'beans', 'potatoes'],
  ARRAY['Produce aggregation', 'Input distribution', 'Market information sharing', 'Extension services coordination'],
  true, true
),

-- Njoro Dairy Farmers Cooperative
(
  gen_random_uuid(),
  'Njoro Dairy Farmers Cooperative Society',
  'CS/2018/0089',
  'Leading dairy cooperative in Njoro sub-county, providing milk collection, cooling, and marketing services to smallholder dairy farmers.',
  'Njoro', 'Njoro', 'Nakuru',
  '+254712345005', '+254712345005', 'njoro.dairy@gmail.com',
  'Peter Kamau', '+254712345006',
  450, 220, 180, 50,
  ARRAY['dairy', 'fodder'],
  ARRAY['Milk collection and cooling', 'AI services', 'Veterinary care coordination', 'Fodder production', 'Credit and savings'],
  true, false
),

-- Molo Wheat Farmers Cooperative
(
  gen_random_uuid(),
  'Molo Wheat Farmers Cooperative Society',
  'CS/2017/0045',
  'Cooperative of wheat farmers in Molo focusing on mechanized farming, quality seeds, and direct market access.',
  'Molo', 'Molo', 'Nakuru',
  '+254712345007', '+254712345007', 'molo.wheat@gmail.com',
  'David Kiptoo', '+254712345008',
  380, 250, 100, 30,
  ARRAY['wheat', 'barley', 'maize'],
  ARRAY['Tractor hire services', 'Certified seed production', 'Grain aggregation and marketing', 'Storage facilities'],
  true, false
),

-- Naivasha Horticulture Cooperative
(
  gen_random_uuid(),
  'Naivasha Smallholder Horticulture Cooperative',
  'CS/2021/0312',
  'Cooperative supporting smallholder vegetable and flower farmers with market access to Nairobi and export markets.',
  'Naivasha', 'Naivasha', 'Nakuru',
  '+254712345009', '+254712345009', 'naivasha.horti@gmail.com',
  'Grace Wanjiku', '+254712345010',
  280, 120, 130, 30,
  ARRAY['vegetables', 'fruits', 'flowers'],
  ARRAY['Export market linkages', 'Quality certification', 'Cold chain coordination', 'Training on GAP', 'Water management'],
  true, false
),

-- Rongai Mixed Farming Cooperative
(
  gen_random_uuid(),
  'Rongai Mixed Farming Cooperative Society',
  'CS/2019/0198',
  'Multi-enterprise cooperative supporting diversified farming including crops, dairy, and poultry.',
  'Rongai', 'Rongai', 'Nakuru',
  '+254712345011', '+254712345011', 'rongai.mixed@gmail.com',
  'Samuel Rono', '+254712345012',
  420, 230, 150, 40,
  ARRAY['maize', 'beans', 'dairy', 'poultry'],
  ARRAY['Input supply', 'Marketing support', 'Training and extension', 'Savings and credit', 'Insurance facilitation'],
  true, false
),

-- Subukia Vegetable Growers Cooperative
(
  gen_random_uuid(),
  'Subukia Vegetable Growers Cooperative',
  'CS/2020/0267',
  'Specialized vegetable growers cooperative focusing on tomatoes, cabbages, and kale for local and Nairobi markets.',
  'Subukia', 'Subukia', 'Nakuru',
  '+254712345013', '+254712345013', 'subukia.veg@gmail.com',
  'Elizabeth Wambui', '+254712345014',
  190, 80, 90, 20,
  ARRAY['vegetables', 'tomatoes'],
  ARRAY['Greenhouse farming support', 'Irrigation coordination', 'Market linkages', 'Pesticide management training'],
  true, false
),

-- Gilgil Livestock Farmers Cooperative
(
  gen_random_uuid(),
  'Gilgil Livestock Farmers Cooperative',
  'CS/2018/0134',
  'Cooperative supporting livestock farmers with animal health services, fodder, and market access.',
  'Gilgil', 'Gilgil', 'Nakuru',
  '+254712345015', '+254712345015', 'gilgil.livestock@gmail.com',
  'Joseph Maina', '+254712345016',
  210, 150, 45, 15,
  ARRAY['livestock', 'goats', 'sheep'],
  ARRAY['Livestock marketing', 'Veterinary services', 'Fodder bulking', 'Breed improvement'],
  true, false
),

-- Bahati Women Farmers Cooperative
(
  gen_random_uuid(),
  'Bahati Women Farmers Cooperative Society',
  'CS/2020/0345',
  'Women-led cooperative empowering female farmers through collective action, training, and market access.',
  'Bahati', 'Nakuru North', 'Nakuru',
  '+254712345017', '+254712345017', 'bahati.women@gmail.com',
  'Jane Njeri', '+254712345018',
  180, 15, 145, 20,
  ARRAY['vegetables', 'poultry', 'dairy'],
  ARRAY['Women empowerment', 'Financial literacy', 'Value addition training', 'Table banking', 'Market linkages'],
  true, true
),

-- Keringet Climate-Smart Farming Cooperative
(
  gen_random_uuid(),
  'Keringet Climate-Smart Farming Cooperative',
  'CS/2022/0089',
  'Innovative cooperative promoting climate-smart agriculture practices in water-scarce Keringet ward.',
  'Keringet', 'Kuresoi South', 'Nakuru',
  '+254712345019', '+254712345019', 'keringet.climate@gmail.com',
  'Paul Langat', '+254712345020',
  160, 90, 55, 15,
  ARRAY['maize', 'beans', 'sorghum'],
  ARRAY['Drought-tolerant seed promotion', 'Water harvesting', 'Soil conservation', 'Climate information services', 'Agroforestry'],
  true, true
),

-- Kamara Water Users Cooperative
(
  gen_random_uuid(),
  'Kamara Water Users Association',
  'WUA/2023/0012',
  'Water users association managing the Kiboko Spring water infrastructure for community benefit.',
  'Kamara', 'Kuresoi North', 'Nakuru',
  '+254712345021', '+254712345021', 'kamara.water@gmail.com',
  'Michael Korir', '+254712345022',
  340, 200, 110, 30,
  ARRAY['water', 'vegetables'],
  ARRAY['Water distribution', 'Infrastructure maintenance', 'Catchment conservation', 'Irrigation coordination'],
  true, true
),

-- Olenguruone Farmers Cooperative
(
  gen_random_uuid(),
  'Olenguruone Small Scale Farmers Cooperative',
  'CS/2019/0156',
  'Cooperative serving smallholder farmers in the tea and maize zones of Olenguruone.',
  'Olenguruone', 'Kuresoi South', 'Nakuru',
  '+254712345023', '+254712345023', 'olenguruone.farmers@gmail.com',
  'Charles Kipngetich', '+254712345024',
  290, 170, 95, 25,
  ARRAY['maize', 'potatoes', 'tea'],
  ARRAY['Input supply', 'Marketing', 'Extension services', 'Transport coordination'],
  true, false
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- ADDITIONAL FACILITIES (Extension offices, Agrovets, Training)
-- =====================================================

INSERT INTO facilities (
  id, code, name, type, description, ward, sub_county, county,
  physical_address, location_description, gps_latitude, gps_longitude,
  status, capacity_value, capacity_unit, operating_hours, is_24_hours,
  contact_name, contact_phone, ownership_type, is_free, verified, beneficiary_count
) VALUES

-- Extension Offices
(
  gen_random_uuid(),
  'EXT-NJO-001',
  'Njoro Sub-County Agricultural Office',
  'extension_office',
  'Government agricultural extension office providing advisory services to farmers in Njoro sub-county.',
  'Njoro', 'Njoro', 'Nakuru',
  'Njoro Town, opposite Njoro Police Station', 'Main government offices complex',
  -0.3328, 35.9348,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Sub-County Agricultural Officer', '+254722285086',
  'government', true, true, 15000
),
(
  gen_random_uuid(),
  'EXT-MLO-001',
  'Molo Sub-County Agricultural Office',
  'extension_office',
  'Agricultural extension services for Molo sub-county farmers.',
  'Molo', 'Molo', 'Nakuru',
  'Molo Town, County Offices', 'Near Molo market',
  -0.2500, 35.7333,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Sub-County Agricultural Officer', '+254722285087',
  'government', true, true, 12000
),
(
  gen_random_uuid(),
  'EXT-NAI-001',
  'Naivasha Sub-County Agricultural Office',
  'extension_office',
  'Extension services for horticultural and mixed farming in Naivasha.',
  'Naivasha', 'Naivasha', 'Nakuru',
  'Naivasha Town, Government Road', 'Near Naivasha District Hospital',
  -0.7167, 36.4333,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Sub-County Agricultural Officer', '+254722285088',
  'government', true, true, 18000
),

-- Veterinary Clinics
(
  gen_random_uuid(),
  'VET-NJO-001',
  'Njoro Government Veterinary Clinic',
  'veterinary_clinic',
  'Government veterinary clinic providing animal health services, AI services, and disease surveillance.',
  'Njoro', 'Njoro', 'Nakuru',
  'Njoro Town', 'Behind Njoro Market',
  -0.3340, 35.9360,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Veterinary Officer', '+254722285089',
  'government', false, true, 8000
),
(
  gen_random_uuid(),
  'VET-RON-001',
  'Rongai Veterinary Services',
  'veterinary_clinic',
  'Veterinary clinic serving livestock farmers in Rongai sub-county.',
  'Rongai', 'Rongai', 'Nakuru',
  'Rongai Town', 'Near Rongai Market',
  -0.1833, 35.8667,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Veterinary Officer', '+254722285090',
  'government', false, true, 6000
),

-- Agrovets
(
  gen_random_uuid(),
  'AGV-KIP-001',
  'Kiptororo Agrovet',
  'agrovet',
  'Agricultural inputs shop serving Kiptororo ward with seeds, fertilizers, and pesticides.',
  'Kiptororo', 'Kuresoi North', 'Nakuru',
  'Chemare Trading Centre', 'Main road, next to the market',
  -0.3810, 35.6520,
  'operational', NULL, NULL,
  '{"monday": {"open": "07:00", "close": "18:00"}, "tuesday": {"open": "07:00", "close": "18:00"}, "wednesday": {"open": "07:00", "close": "18:00"}, "thursday": {"open": "07:00", "close": "18:00"}, "friday": {"open": "07:00", "close": "18:00"}, "saturday": {"open": "07:00", "close": "14:00"}}',
  false,
  'Agrovet Manager', '+254722285091',
  'private', false, true, 2000
),
(
  gen_random_uuid(),
  'AGV-NJO-001',
  'Njoro Farm Supplies',
  'agrovet',
  'Full-service agricultural inputs supplier with certified seeds and animal health products.',
  'Njoro', 'Njoro', 'Nakuru',
  'Njoro Town', 'Near Egerton University Gate',
  -0.3350, 35.9380,
  'operational', NULL, NULL,
  '{"monday": {"open": "07:30", "close": "18:00"}, "tuesday": {"open": "07:30", "close": "18:00"}, "wednesday": {"open": "07:30", "close": "18:00"}, "thursday": {"open": "07:30", "close": "18:00"}, "friday": {"open": "07:30", "close": "18:00"}, "saturday": {"open": "08:00", "close": "15:00"}}',
  false,
  'Store Manager', '+254722285092',
  'private', false, true, 5000
),

-- Training Centers
(
  gen_random_uuid(),
  'TRN-NJO-001',
  'Egerton University - Faculty of Agriculture',
  'training_center',
  'Leading agricultural training institution offering courses, research, and extension services.',
  'Njoro', 'Njoro', 'Nakuru',
  'Egerton University Main Campus', 'Off Njoro-Nakuru Highway',
  -0.3862, 35.9288,
  'operational', 500, 'students',
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Dean, Faculty of Agriculture', '+254512217000',
  'government', false, true, 3000
),

-- Research Stations
(
  gen_random_uuid(),
  'RES-NAI-001',
  'KALRO Naivasha Dairy Research Institute',
  'research_station',
  'Kenya Agricultural and Livestock Research Organization center for dairy research, seed production, and soil testing.',
  'Naivasha', 'Naivasha', 'Nakuru',
  'Naivasha, off Mai Mahiu Road', 'KALRO Naivasha Station',
  -0.7200, 36.4400,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Centre Director', '+254722123456',
  'government', false, true, 10000
),
(
  gen_random_uuid(),
  'RES-NJO-001',
  'KALRO Njoro Crop Research Centre',
  'research_station',
  'Agricultural research center focusing on cereals, soil testing, and climate-smart agriculture.',
  'Njoro', 'Njoro', 'Nakuru',
  'KALRO Njoro Station', 'Along Njoro-Mau Narok Road',
  -0.3400, 35.9500,
  'operational', NULL, NULL,
  '{"monday": {"open": "08:00", "close": "17:00"}, "tuesday": {"open": "08:00", "close": "17:00"}, "wednesday": {"open": "08:00", "close": "17:00"}, "thursday": {"open": "08:00", "close": "17:00"}, "friday": {"open": "08:00", "close": "17:00"}}',
  false,
  'Centre Director', '+254722123457',
  'government', false, true, 8000
),

-- Seed Banks
(
  gen_random_uuid(),
  'SDB-MLO-001',
  'Molo Community Seed Bank',
  'seed_bank',
  'Community-managed seed bank preserving local varieties and distributing quality seeds.',
  'Molo', 'Molo', 'Nakuru',
  'Molo Town', 'Near Molo Farmers Training Centre',
  -0.2520, 35.7350,
  'operational', 5, 'tons',
  '{"monday": {"open": "08:00", "close": "16:00"}, "wednesday": {"open": "08:00", "close": "16:00"}, "friday": {"open": "08:00", "close": "16:00"}}',
  false,
  'Seed Bank Coordinator', '+254722285095',
  'community', false, true, 3000
),

-- Market Sheds
(
  gen_random_uuid(),
  'MKT-SIR-001',
  'Sirikwa Agricultural Market Shed',
  'market_shed',
  'Covered market facility for agricultural produce trading and aggregation.',
  'Sirikwa', 'Kuresoi North', 'Nakuru',
  'Sirikwa Trading Centre', 'Main market area',
  -0.2980, 35.6490,
  'operational', 20, 'stalls',
  '{"monday": {"open": "06:00", "close": "18:00"}, "tuesday": {"open": "06:00", "close": "18:00"}, "wednesday": {"open": "06:00", "close": "18:00"}, "thursday": {"open": "06:00", "close": "18:00"}, "friday": {"open": "06:00", "close": "18:00"}, "saturday": {"open": "06:00", "close": "14:00"}}',
  false,
  'Market Manager', '+254722285096',
  'community', false, true, 1500
)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- EXTENSION OFFICERS TABLE (if not exists)
-- =====================================================

CREATE TABLE IF NOT EXISTS extension_officers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100),
  title VARCHAR(100),
  phone VARCHAR(20),
  whatsapp VARCHAR(20),
  email VARCHAR(255),
  ward VARCHAR(100),
  sub_county VARCHAR(100),
  county VARCHAR(100) DEFAULT 'Nakuru',
  office_location VARCHAR(255),
  office_latitude DECIMAL(10, 6),
  office_longitude DECIMAL(10, 6),
  specializations TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed extension officers
INSERT INTO extension_officers (
  first_name, last_name, title, phone, whatsapp, email,
  ward, sub_county, office_location, office_latitude, office_longitude,
  specializations, is_active
) VALUES
('John', 'Kipchoge', 'Sub-County Agricultural Officer', '+254722285001', '+254722285001', 'john.kipchoge@nakuru.go.ke', NULL, 'Njoro', 'Njoro Agricultural Office', -0.3328, 35.9348, ARRAY['Crop production', 'Soil management', 'Extension methodology'], true),
('Mary', 'Wanjiru', 'Ward Agricultural Officer', '+254722285002', '+254722285002', 'mary.wanjiru@nakuru.go.ke', 'Kiptororo', 'Kuresoi North', 'Kiptororo Ward Office', -0.38, 35.65, ARRAY['Potato farming', 'Post-harvest management', 'Climate-smart agriculture'], true),
('Peter', 'Langat', 'Ward Agricultural Officer', '+254722285003', '+254722285003', 'peter.langat@nakuru.go.ke', 'Sirikwa', 'Kuresoi North', 'Sirikwa Ward Office', -0.2968, 35.6473, ARRAY['Maize farming', 'Fertilizer management', 'Crop rotation'], true),
('Grace', 'Chepkoech', 'Ward Agricultural Officer', '+254722285004', '+254722285004', 'grace.chepkoech@nakuru.go.ke', 'Molo', 'Molo', 'Molo Agricultural Office', -0.25, 35.7333, ARRAY['Wheat production', 'Mechanization', 'Seed certification'], true),
('James', 'Ochieng', 'Sub-County Agricultural Officer', '+254722285005', '+254722285005', 'james.ochieng@nakuru.go.ke', NULL, 'Naivasha', 'Naivasha Agricultural Office', -0.7167, 36.4333, ARRAY['Horticulture', 'Irrigation', 'Export standards'], true),
('Sarah', 'Njoki', 'Ward Agricultural Officer', '+254722285006', '+254722285006', 'sarah.njoki@nakuru.go.ke', 'Bahati', 'Nakuru North', 'Bahati Ward Office', -0.2, 36.1, ARRAY['Dairy farming', 'Fodder production', 'Livestock management'], true),
('David', 'Korir', 'Ward Agricultural Officer', '+254722285007', '+254722285007', 'david.korir@nakuru.go.ke', 'Rongai', 'Rongai', 'Rongai Agricultural Office', -0.1833, 35.8667, ARRAY['Mixed farming', 'Soil conservation', 'Water harvesting'], true),
('Elizabeth', 'Achieng', 'Ward Agricultural Officer', '+254722285008', '+254722285008', 'elizabeth.achieng@nakuru.go.ke', 'Subukia', 'Subukia', 'Subukia Ward Office', -0.05, 36.2, ARRAY['Vegetable production', 'Greenhouse farming', 'Market linkages'], true),
('Michael', 'Kiprop', 'Ward Agricultural Officer', '+254722285009', '+254722285009', 'michael.kiprop@nakuru.go.ke', 'Keringet', 'Kuresoi South', 'Keringet Ward Office', -0.4663, 35.6914, ARRAY['Water management', 'Drought resilience', 'Agroforestry'], true),
('Anne', 'Mutua', 'Ward Agricultural Officer', '+254722285010', '+254722285010', 'anne.mutua@nakuru.go.ke', 'Gilgil', 'Gilgil', 'Gilgil Agricultural Office', -0.5001, 36.3169, ARRAY['Livestock', 'Pasture management', 'Animal health'], true)
ON CONFLICT DO NOTHING;

-- =====================================================
-- COOPERATIVE MEMBERSHIPS TABLE (for join functionality)
-- =====================================================

CREATE TABLE IF NOT EXISTS cooperative_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  cooperative_id UUID NOT NULL REFERENCES cooperatives(id) ON DELETE CASCADE,
  role VARCHAR(50) DEFAULT 'member',
  status VARCHAR(50) DEFAULT 'active',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, cooperative_id)
);

CREATE INDEX IF NOT EXISTS idx_coop_memberships_user ON cooperative_memberships(user_id);
CREATE INDEX IF NOT EXISTS idx_coop_memberships_coop ON cooperative_memberships(cooperative_id);

-- =====================================================
-- Fix courses table if category column is missing
-- =====================================================

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'courses' AND column_name = 'category'
  ) THEN
    ALTER TABLE courses ADD COLUMN category VARCHAR(100);
  END IF;
END $$;

-- Create index on category if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category);
