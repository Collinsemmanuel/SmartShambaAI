-- =====================================================
-- ADD PUBLIC READ ACCESS POLICIES
-- =====================================================
-- Ensures anonymous users can read public data like
-- facilities, cooperatives, courses, wards, and flocca_projects
-- =====================================================

-- First, enable RLS on tables that need it (if not already enabled)
-- Then add policies for public read access

-- FACILITIES: Enable RLS and add public read policy
ALTER TABLE facilities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "facilities_public_read" ON facilities;
CREATE POLICY "facilities_public_read" ON facilities
    FOR SELECT
    USING (true);

-- COOPERATIVES: Enable RLS and add public read policy
ALTER TABLE cooperatives ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "cooperatives_public_read" ON cooperatives;
CREATE POLICY "cooperatives_public_read" ON cooperatives
    FOR SELECT
    USING (true);

-- WARDS: Enable RLS and add public read policy
ALTER TABLE wards ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "wards_public_read" ON wards;
CREATE POLICY "wards_public_read" ON wards
    FOR SELECT
    USING (true);

-- FLOCCA_PROJECTS: Enable RLS and add public read policy
ALTER TABLE flocca_projects ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "flocca_projects_public_read" ON flocca_projects;
CREATE POLICY "flocca_projects_public_read" ON flocca_projects
    FOR SELECT
    USING (true);

-- COURSES: Enable RLS and add public read policy
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "courses_public_read" ON courses;
CREATE POLICY "courses_public_read" ON courses
    FOR SELECT
    USING (true);

-- MODULES: Enable RLS and add public read policy
ALTER TABLE modules ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "modules_public_read" ON modules;
CREATE POLICY "modules_public_read" ON modules
    FOR SELECT
    USING (true);

-- LESSONS: Enable RLS and add public read policy
ALTER TABLE lessons ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "lessons_public_read" ON lessons;
CREATE POLICY "lessons_public_read" ON lessons
    FOR SELECT
    USING (true);

-- EXTENSION_OFFICERS: Enable RLS and add public read policy (if table exists)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'extension_officers') THEN
        EXECUTE 'ALTER TABLE extension_officers ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "extension_officers_public_read" ON extension_officers';
        EXECUTE 'CREATE POLICY "extension_officers_public_read" ON extension_officers FOR SELECT USING (true)';
    END IF;
END $$;

-- =====================================================
-- UPDATE COOPERATIVES WITH GPS COORDINATES
-- =====================================================
-- Add GPS coordinates to existing cooperatives that are missing them

UPDATE cooperatives SET
    gps_latitude = -0.3867,
    gps_longitude = 35.6450
WHERE name LIKE '%Kiptororo%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.2967,
    gps_longitude = 35.6473
WHERE name LIKE '%Sirikwa%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.1700,
    gps_longitude = 35.6900
WHERE name LIKE '%Kamara%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.2600,
    gps_longitude = 35.7300
WHERE name LIKE '%Molo%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.3300,
    gps_longitude = 35.9400
WHERE name LIKE '%Njoro%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.1833,
    gps_longitude = 35.8667
WHERE name LIKE '%Rongai%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.2500,
    gps_longitude = 35.7333
WHERE name LIKE '%Olenguruone%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.7167,
    gps_longitude = 36.4333
WHERE name LIKE '%Naivasha%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.2833,
    gps_longitude = 36.0667
WHERE name LIKE '%Nakuru%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.5000,
    gps_longitude = 35.6000
WHERE name LIKE '%Keringet%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.3500,
    gps_longitude = 35.5833
WHERE name LIKE '%Kiptagich%' AND gps_latitude IS NULL;

UPDATE cooperatives SET
    gps_latitude = -0.4600,
    gps_longitude = 35.6914
WHERE name LIKE '%Chebaraa%' AND gps_latitude IS NULL;

-- =====================================================
-- VERIFY DATA
-- =====================================================
-- This comment is for reference - run these queries to verify:
-- SELECT name, gps_latitude, gps_longitude FROM facilities WHERE gps_latitude IS NOT NULL LIMIT 10;
-- SELECT name, gps_latitude, gps_longitude FROM cooperatives WHERE gps_latitude IS NOT NULL LIMIT 10;
-- SELECT title_en, status FROM courses WHERE status = 'published' LIMIT 10;
