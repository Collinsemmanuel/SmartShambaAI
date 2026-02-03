-- =====================================================
-- Migration 003: Workflow Enhancements for WhatsApp v2
-- =====================================================
-- This migration works WITH the existing schema (schema.sql)
-- It adds helper functions and views needed by the n8n workflow
--
-- Existing tables used:
--   - users (has whatsapp_number, preferred_language, etc.)
--   - conversations (has user_id reference)
--   - enrollments (has user_id, course_id references)
--   - courses (has slug, title_en, etc.)
-- =====================================================

-- =====================================================
-- 1. Enhanced get_or_create_user Function
-- =====================================================
-- This replaces the simple find_or_create_whatsapp_user with more features

CREATE OR REPLACE FUNCTION get_or_create_user(
  p_whatsapp_number VARCHAR(20),
  p_profile_name VARCHAR(100) DEFAULT 'Farmer',
  p_language VARCHAR(5) DEFAULT 'en'
)
RETURNS JSON AS $$
DECLARE
  v_user users%ROWTYPE;
  v_lang language_code;
BEGIN
  -- Convert string to enum (with fallback)
  BEGIN
    v_lang := p_language::language_code;
  EXCEPTION WHEN invalid_text_representation THEN
    v_lang := 'en'::language_code;
  END;

  -- Try to get existing user
  SELECT * INTO v_user
  FROM users
  WHERE whatsapp_number = p_whatsapp_number;

  IF v_user.id IS NULL THEN
    -- Create new user
    INSERT INTO users (
      whatsapp_number,
      first_name,
      preferred_language,
      whatsapp_verified,
      whatsapp_opt_in,
      whatsapp_opt_in_date,
      onboarding_platform,
      last_whatsapp_interaction,
      status
    )
    VALUES (
      p_whatsapp_number,
      p_profile_name,
      v_lang,
      TRUE,
      TRUE,
      NOW(),
      'whatsapp',
      NOW(),
      'active'
    )
    RETURNING * INTO v_user;
  ELSE
    -- Update existing user's last interaction
    UPDATE users
    SET
      last_whatsapp_interaction = NOW(),
      first_name = CASE
        WHEN p_profile_name != 'Farmer' AND p_profile_name IS NOT NULL
        THEN p_profile_name
        ELSE first_name
      END,
      updated_at = NOW()
    WHERE whatsapp_number = p_whatsapp_number
    RETURNING * INTO v_user;
  END IF;

  RETURN json_build_object(
    'id', v_user.id,
    'whatsapp_number', v_user.whatsapp_number,
    'first_name', v_user.first_name,
    'preferred_language', v_user.preferred_language,
    'ward', v_user.ward,
    'last_whatsapp_interaction', v_user.last_whatsapp_interaction
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 2. Enroll User by WhatsApp Function
-- =====================================================
-- Enrolls a user in a course using their WhatsApp number

CREATE OR REPLACE FUNCTION enroll_user_by_whatsapp(
  p_whatsapp_number VARCHAR(20),
  p_course_slug VARCHAR(50)
)
RETURNS JSON AS $$
DECLARE
  v_user_id UUID;
  v_course_id UUID;
  v_enrollment enrollments%ROWTYPE;
  v_course courses%ROWTYPE;
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id
  FROM users
  WHERE whatsapp_number = p_whatsapp_number;

  IF v_user_id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'User not found. Send any message first to register.'
    );
  END IF;

  -- Get course ID
  SELECT * INTO v_course
  FROM courses
  WHERE slug = p_course_slug AND status = 'published';

  IF v_course.id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'Course not found: ' || p_course_slug,
      'available_courses', (
        SELECT json_agg(slug) FROM courses WHERE status = 'published'
      )
    );
  END IF;

  -- Upsert enrollment
  INSERT INTO enrollments (user_id, course_id, enrolled_via, delivery_platform, status)
  VALUES (v_user_id, v_course.id, 'whatsapp', 'whatsapp', 'active')
  ON CONFLICT (user_id, course_id)
  DO UPDATE SET
    status = 'active',
    enrolled_at = NOW()
  RETURNING * INTO v_enrollment;

  RETURN json_build_object(
    'success', TRUE,
    'enrollment_id', v_enrollment.id,
    'course_slug', p_course_slug,
    'course_title', v_course.title_en,
    'course_title_sw', v_course.title_sw,
    'enrolled_at', v_enrollment.enrolled_at
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 3. Get User Enrollments by WhatsApp
-- =====================================================

CREATE OR REPLACE FUNCTION get_user_enrollments_by_whatsapp(
  p_whatsapp_number VARCHAR(20)
)
RETURNS JSON AS $$
DECLARE
  v_user_id UUID;
  v_enrollments JSON;
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id
  FROM users
  WHERE whatsapp_number = p_whatsapp_number;

  IF v_user_id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'User not found',
      'enrollments', '[]'::json
    );
  END IF;

  -- Get enrollments with course info
  SELECT json_agg(
    json_build_object(
      'course_slug', c.slug,
      'course_title', c.title_en,
      'course_title_sw', c.title_sw,
      'status', e.status,
      'progress', COALESCE(e.progress_percentage, 0),
      'enrolled_at', e.enrolled_at
    )
  ) INTO v_enrollments
  FROM enrollments e
  JOIN courses c ON e.course_id = c.id
  WHERE e.user_id = v_user_id
  AND e.status = 'active';

  RETURN json_build_object(
    'success', TRUE,
    'enrollments', COALESCE(v_enrollments, '[]'::json)
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 4. Update User Language Preference
-- =====================================================

CREATE OR REPLACE FUNCTION update_user_language(
  p_whatsapp_number VARCHAR(20),
  p_language VARCHAR(5)
)
RETURNS JSON AS $$
DECLARE
  v_user users%ROWTYPE;
  v_lang language_code;
BEGIN
  -- Validate and convert language
  BEGIN
    v_lang := p_language::language_code;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'Invalid language. Use: en, sw, or ki'
    );
  END;

  -- Update user
  UPDATE users
  SET
    preferred_language = v_lang,
    updated_at = NOW()
  WHERE whatsapp_number = p_whatsapp_number
  RETURNING * INTO v_user;

  IF v_user.id IS NULL THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'User not found'
    );
  END IF;

  RETURN json_build_object(
    'success', TRUE,
    'language', v_lang,
    'message', CASE v_lang
      WHEN 'en' THEN 'Language set to English'
      WHEN 'sw' THEN 'Lugha imewekwa Kiswahili'
      WHEN 'ki' THEN 'Ruthiomi ni Gĩkũyũ'
    END
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 5. Log Conversation (simplified for n8n)
-- =====================================================
-- Creates or updates conversation and adds messages

CREATE OR REPLACE FUNCTION log_whatsapp_conversation(
  p_whatsapp_number VARCHAR(20),
  p_user_message TEXT,
  p_ai_response TEXT,
  p_session_id VARCHAR(100) DEFAULT NULL,
  p_language VARCHAR(5) DEFAULT 'en'
)
RETURNS JSON AS $$
DECLARE
  v_user_id UUID;
  v_conversation_id UUID;
  v_user_message_id UUID;
  v_ai_message_id UUID;
BEGIN
  -- Get user ID (create if needed)
  SELECT id INTO v_user_id
  FROM users
  WHERE whatsapp_number = p_whatsapp_number;

  IF v_user_id IS NULL THEN
    -- Create user first
    INSERT INTO users (whatsapp_number, first_name, whatsapp_verified, onboarding_platform)
    VALUES (p_whatsapp_number, 'Farmer', TRUE, 'whatsapp')
    RETURNING id INTO v_user_id;
  END IF;

  -- Find or create conversation
  SELECT id INTO v_conversation_id
  FROM conversations
  WHERE user_id = v_user_id
    AND platform = 'whatsapp'
    AND status = 'active'
    AND (created_at > NOW() - INTERVAL '24 hours' OR whatsapp_conversation_sid = p_session_id)
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_conversation_id IS NULL THEN
    INSERT INTO conversations (user_id, platform, status, whatsapp_conversation_sid)
    VALUES (v_user_id, 'whatsapp', 'active', p_session_id)
    RETURNING id INTO v_conversation_id;
  END IF;

  -- Log user message
  INSERT INTO messages (conversation_id, user_id, platform, role, content, status)
  VALUES (v_conversation_id, v_user_id, 'whatsapp', 'user', p_user_message, 'delivered')
  RETURNING id INTO v_user_message_id;

  -- Log AI response
  INSERT INTO messages (conversation_id, user_id, platform, role, content, status)
  VALUES (v_conversation_id, v_user_id, 'whatsapp', 'assistant', p_ai_response, 'sent')
  RETURNING id INTO v_ai_message_id;

  RETURN json_build_object(
    'success', TRUE,
    'conversation_id', v_conversation_id,
    'user_message_id', v_user_message_id,
    'ai_message_id', v_ai_message_id
  );
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- 6. Grant permissions for service role
-- =====================================================

-- Allow anon/service roles to call these functions
GRANT EXECUTE ON FUNCTION get_or_create_user TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION enroll_user_by_whatsapp TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION get_user_enrollments_by_whatsapp TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION update_user_language TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION log_whatsapp_conversation TO anon, authenticated, service_role;

-- =====================================================
-- 7. Useful views for n8n workflow
-- =====================================================

-- View: User summary for quick lookup
CREATE OR REPLACE VIEW user_summary AS
SELECT
  u.id,
  u.whatsapp_number,
  u.first_name,
  u.preferred_language,
  u.ward,
  u.last_whatsapp_interaction,
  COUNT(DISTINCT e.id) as enrolled_courses,
  COUNT(DISTINCT m.id) as total_messages
FROM users u
LEFT JOIN enrollments e ON u.id = e.user_id AND e.status = 'active'
LEFT JOIN messages m ON u.id = m.user_id
WHERE u.whatsapp_number IS NOT NULL
GROUP BY u.id;

-- View: Available courses for WhatsApp
CREATE OR REPLACE VIEW whatsapp_courses AS
SELECT
  slug,
  title_en,
  title_sw,
  description_en,
  description_sw,
  level,
  estimated_hours,
  enrollment_count
FROM courses
WHERE status = 'published' AND available_on_whatsapp = TRUE
ORDER BY enrollment_count DESC;

-- =====================================================
-- Done! Test with:
-- =====================================================
-- SELECT get_or_create_user('+254712345678', 'Test Farmer', 'sw');
-- SELECT enroll_user_by_whatsapp('+254712345678', 'seed-saving');
-- SELECT get_user_enrollments_by_whatsapp('+254712345678');
-- SELECT update_user_language('+254712345678', 'sw');
-- SELECT * FROM whatsapp_courses;
