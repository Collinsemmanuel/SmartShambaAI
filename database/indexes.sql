-- Performance indexes for ShamabSmart API
-- Run this in Supabase SQL Editor after main schema

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);

-- Conversations table indexes  
CREATE INDEX IF NOT EXISTS idx_conversations_user_created ON conversations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);

-- Enrollments table indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_user_course ON enrollments(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_progress ON enrollments(user_id, progress_percentage);

-- Lesson progress indexes
-- Note: lesson_progress links to enrollments, not directly to users
CREATE INDEX IF NOT EXISTS idx_lesson_progress_enrollment ON lesson_progress(enrollment_id, completed_at);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson ON lesson_progress(lesson_id, completed_at);

-- Course modules indexes
CREATE INDEX IF NOT EXISTS idx_modules_course ON modules(course_id, order_index);

-- Lessons indexes
CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id, order_index);

-- Quiz attempts indexes
-- Note: quiz_attempts links to enrollments, not directly to users
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_enrollment ON quiz_attempts(enrollment_id, started_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz ON quiz_attempts(quiz_id, score DESC);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_enrollments_user_active ON enrollments(user_id, completed_at) WHERE completed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_conversations_recent ON conversations(user_id, created_at DESC);

-- Full text search indexes (using english fields)
CREATE INDEX IF NOT EXISTS idx_courses_search ON courses USING gin(to_tsvector('english', title_en || ' ' || COALESCE(description_en, '')));
CREATE INDEX IF NOT EXISTS idx_lessons_search ON lessons USING gin(to_tsvector('english', title_en || ' ' || COALESCE(content_en, '')));

ANALYZE;
