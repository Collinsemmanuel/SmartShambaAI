-- Performance indexes for ShamabSmart API
-- Run this in Supabase SQL Editor after main schema

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_telegram_id ON users(telegram_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);

-- Conversations table indexes  
CREATE INDEX IF NOT EXISTS idx_conversations_user_created ON conversations(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_conversations_updated ON conversations(updated_at DESC);

-- Enrollments table indexes
CREATE INDEX IF NOT EXISTS idx_enrollments_user_course ON enrollments(user_id, course_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user_progress ON enrollments(user_id, progress_percentage);

-- Lesson progress indexes
CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress(user_id, completed);
CREATE INDEX IF NOT EXISTS idx_lesson_progress_lesson ON lesson_progress(lesson_id, completed);

-- Course modules indexes
CREATE INDEX IF NOT EXISTS idx_course_modules_course ON course_modules(course_id, order_index);

-- Lessons indexes
CREATE INDEX IF NOT EXISTS idx_lessons_module ON lessons(module_id, order_index);

-- Quiz attempts indexes
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user ON quiz_attempts(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_quiz ON quiz_attempts(quiz_id, score DESC);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_enrollments_user_active ON enrollments(user_id, completed_at) WHERE completed_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_conversations_recent ON conversations(user_id, created_at DESC) WHERE created_at > NOW() - INTERVAL '30 days';

-- Full text search indexes
CREATE INDEX IF NOT EXISTS idx_courses_search ON courses USING gin(to_tsvector('english', title || ' ' || description));
CREATE INDEX IF NOT EXISTS idx_lessons_search ON lessons USING gin(to_tsvector('english', title || ' ' || content));

ANALYZE;
