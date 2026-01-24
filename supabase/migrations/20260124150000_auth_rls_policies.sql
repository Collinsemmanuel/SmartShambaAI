-- =====================================================
-- AUTHENTICATION RLS POLICIES
-- =====================================================
-- Enable users to manage their own profiles
-- =====================================================

-- Create users table if not exists (for profile data)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255) NOT NULL,
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  phone_number VARCHAR(50),
  whatsapp_number VARCHAR(50),
  ward VARCHAR(100),
  sub_county VARCHAR(100),
  county VARCHAR(100) DEFAULT 'Nakuru',
  primary_crops TEXT[],
  farm_size_acres DECIMAL(10, 2),
  farming_experience_years INTEGER,
  preferred_language VARCHAR(10) DEFAULT 'en',
  role VARCHAR(50) DEFAULT 'farmer',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile
DROP POLICY IF EXISTS "users_read_own" ON users;
CREATE POLICY "users_read_own" ON users
  FOR SELECT
  USING (auth.uid() = id);

-- Users can insert their own profile
DROP POLICY IF EXISTS "users_insert_own" ON users;
CREATE POLICY "users_insert_own" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
DROP POLICY IF EXISTS "users_update_own" ON users;
CREATE POLICY "users_update_own" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Service role can do anything (for backend API)
DROP POLICY IF EXISTS "users_service_role" ON users;
CREATE POLICY "users_service_role" ON users
  FOR ALL
  USING (auth.jwt() ->> 'role' = 'service_role');

-- Enable RLS on enrollments table for user progress
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "enrollments_read_own" ON enrollments;
CREATE POLICY "enrollments_read_own" ON enrollments
  FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "enrollments_insert_own" ON enrollments;
CREATE POLICY "enrollments_insert_own" ON enrollments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "enrollments_update_own" ON enrollments;
CREATE POLICY "enrollments_update_own" ON enrollments
  FOR UPDATE
  USING (auth.uid() = user_id);

-- Enable RLS on lesson_completions for tracking progress (if exists)
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'lesson_completions') THEN
        EXECUTE 'ALTER TABLE lesson_completions ENABLE ROW LEVEL SECURITY';
        EXECUTE 'DROP POLICY IF EXISTS "lesson_completions_read_own" ON lesson_completions';
        EXECUTE 'CREATE POLICY "lesson_completions_read_own" ON lesson_completions FOR SELECT USING (auth.uid() = user_id)';
        EXECUTE 'DROP POLICY IF EXISTS "lesson_completions_insert_own" ON lesson_completions';
        EXECUTE 'CREATE POLICY "lesson_completions_insert_own" ON lesson_completions FOR INSERT WITH CHECK (auth.uid() = user_id)';
    END IF;
END $$;
