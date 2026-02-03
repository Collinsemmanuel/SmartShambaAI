-- Migration: User Profiles and Enrollments for WhatsApp Bot v2
-- Run this in Supabase SQL Editor

-- =====================================================
-- 1. User Profiles Table
-- =====================================================
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number VARCHAR(20) UNIQUE NOT NULL,
  profile_name VARCHAR(100),
  preferred_language VARCHAR(5) DEFAULT 'en',
  location VARCHAR(100),
  ward VARCHAR(50),
  farm_size_acres DECIMAL(10,2),
  main_crops TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  last_active_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total_messages INTEGER DEFAULT 0,
  total_courses_enrolled INTEGER DEFAULT 0
);

-- Index for fast lookup
CREATE INDEX IF NOT EXISTS idx_user_profiles_whatsapp ON user_profiles(whatsapp_number);

-- =====================================================
-- 2. Enrollments Table
-- =====================================================
CREATE TABLE IF NOT EXISTS enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number VARCHAR(20) NOT NULL,
  course_slug VARCHAR(50) NOT NULL,
  status VARCHAR(20) DEFAULT 'enrolled', -- enrolled, in_progress, completed, unenrolled
  progress INTEGER DEFAULT 0, -- 0-100 percentage
  current_module INTEGER DEFAULT 1,
  enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  certificate_issued BOOLEAN DEFAULT FALSE,

  UNIQUE(whatsapp_number, course_slug)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON enrollments(whatsapp_number);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON enrollments(course_slug);
CREATE INDEX IF NOT EXISTS idx_enrollments_status ON enrollments(status);

-- =====================================================
-- 3. Course Progress Table (lesson-level tracking)
-- =====================================================
CREATE TABLE IF NOT EXISTS course_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number VARCHAR(20) NOT NULL,
  course_slug VARCHAR(50) NOT NULL,
  module_number INTEGER NOT NULL,
  lesson_number INTEGER NOT NULL,
  completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP WITH TIME ZONE,
  quiz_score INTEGER, -- for quizzes

  UNIQUE(whatsapp_number, course_slug, module_number, lesson_number)
);

-- =====================================================
-- 4. Get or Create User Function
-- =====================================================
CREATE OR REPLACE FUNCTION get_or_create_user(
  p_whatsapp_number VARCHAR(20),
  p_profile_name VARCHAR(100) DEFAULT 'Farmer',
  p_language VARCHAR(5) DEFAULT 'en'
)
RETURNS JSON AS $$
DECLARE
  v_user user_profiles%ROWTYPE;
BEGIN
  -- Try to get existing user
  SELECT * INTO v_user
  FROM user_profiles
  WHERE whatsapp_number = p_whatsapp_number;

  IF v_user.id IS NULL THEN
    -- Create new user
    INSERT INTO user_profiles (whatsapp_number, profile_name, preferred_language, last_active_at, total_messages)
    VALUES (p_whatsapp_number, p_profile_name, p_language, NOW(), 1)
    RETURNING * INTO v_user;
  ELSE
    -- Update existing user
    UPDATE user_profiles
    SET
      last_active_at = NOW(),
      total_messages = total_messages + 1,
      profile_name = COALESCE(NULLIF(p_profile_name, 'Farmer'), profile_name)
    WHERE whatsapp_number = p_whatsapp_number
    RETURNING * INTO v_user;
  END IF;

  RETURN row_to_json(v_user);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 5. Enroll User Function
-- =====================================================
CREATE OR REPLACE FUNCTION enroll_user(
  p_whatsapp_number VARCHAR(20),
  p_course_slug VARCHAR(50)
)
RETURNS JSON AS $$
DECLARE
  v_enrollment enrollments%ROWTYPE;
BEGIN
  -- Upsert enrollment
  INSERT INTO enrollments (whatsapp_number, course_slug, status, enrolled_at)
  VALUES (p_whatsapp_number, p_course_slug, 'enrolled', NOW())
  ON CONFLICT (whatsapp_number, course_slug)
  DO UPDATE SET
    status = 'enrolled',
    enrolled_at = NOW()
  RETURNING * INTO v_enrollment;

  -- Update user profile
  UPDATE user_profiles
  SET total_courses_enrolled = (
    SELECT COUNT(*) FROM enrollments
    WHERE whatsapp_number = p_whatsapp_number AND status != 'unenrolled'
  )
  WHERE whatsapp_number = p_whatsapp_number;

  RETURN row_to_json(v_enrollment);
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 6. Update Conversation Table (add language column)
-- =====================================================
ALTER TABLE conversations
ADD COLUMN IF NOT EXISTS language VARCHAR(5) DEFAULT 'en';

-- =====================================================
-- 7. Row Level Security (RLS)
-- =====================================================

-- Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_progress ENABLE ROW LEVEL SECURITY;

-- Policies for service role (n8n workflow uses service key)
CREATE POLICY "Service role full access to user_profiles" ON user_profiles
  FOR ALL USING (true);

CREATE POLICY "Service role full access to enrollments" ON enrollments
  FOR ALL USING (true);

CREATE POLICY "Service role full access to course_progress" ON course_progress
  FOR ALL USING (true);

-- =====================================================
-- 8. Sample Course Data
-- =====================================================
CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug VARCHAR(50) UNIQUE NOT NULL,
  title VARCHAR(200) NOT NULL,
  title_sw VARCHAR(200),
  description TEXT,
  description_sw TEXT,
  modules_count INTEGER DEFAULT 5,
  duration_weeks INTEGER DEFAULT 2,
  difficulty VARCHAR(20) DEFAULT 'beginner',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert courses if not exists
INSERT INTO courses (slug, title, title_sw, description, modules_count, duration_weeks) VALUES
  ('seed-saving', 'Seed Saving Basics', 'Misingi ya Kuhifadhi Mbegu', 'Learn to save and store your own seeds for next season', 5, 2),
  ('pest-control', 'Natural Pest Control', 'Kudhibiti Wadudu Kiasili', 'Indigenous methods for controlling pests organically', 4, 2),
  ('soil-health', 'Soil Health & Fertility', 'Afya ya Udongo', 'Build fertile soil using local materials', 6, 3),
  ('climate-smart', 'Climate-Smart Farming', 'Kilimo Kinachostahimili Hali ya Hewa', 'Adapt your farming to changing weather patterns', 5, 2)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- Done!
-- =====================================================
-- Run: SELECT * FROM user_profiles LIMIT 5;
-- Run: SELECT * FROM enrollments LIMIT 5;
-- Run: SELECT * FROM courses;
