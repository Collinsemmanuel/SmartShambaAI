-- =============================================================================
-- SHAMBASMART UNIFIED DATABASE SCHEMA
-- =============================================================================
-- Shared database for Telegram Bot + WhatsApp Bot + LMS Web App
-- Database: Supabase (PostgreSQL)
-- Author: ShamabSmart Team
-- Version: 2.0.0 (Multi-channel: Telegram + WhatsApp)
-- =============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- ENUMS
-- =============================================================================

-- User roles
CREATE TYPE user_role AS ENUM ('farmer', 'extension_officer', 'admin', 'expert', 'student');
CREATE TYPE user_status AS ENUM ('active', 'inactive', 'suspended', 'pending_verification');
CREATE TYPE language_code AS ENUM ('en', 'sw', 'ki');

-- Multi-channel support
CREATE TYPE messaging_platform AS ENUM ('telegram', 'whatsapp', 'web', 'sms');
CREATE TYPE conversation_status AS ENUM ('active', 'archived', 'flagged');
CREATE TYPE message_role AS ENUM ('user', 'assistant', 'system');
CREATE TYPE message_status AS ENUM ('sent', 'delivered', 'read', 'failed');

-- LMS enums
CREATE TYPE course_status AS ENUM ('draft', 'published', 'archived');
CREATE TYPE course_level AS ENUM ('beginner', 'intermediate', 'advanced');
CREATE TYPE content_type AS ENUM ('text', 'video', 'audio', 'quiz', 'practical');
CREATE TYPE enrollment_status AS ENUM ('active', 'completed', 'dropped', 'expired');

-- Knowledge base enums
CREATE TYPE knowledge_type AS ENUM ('itk', 'crop_guide', 'climate', 'pest', 'disease', 'market');
CREATE TYPE validation_status AS ENUM ('pending', 'validated', 'rejected', 'needs_review');

-- Organization enums
CREATE TYPE org_type AS ENUM ('government', 'ngo', 'cooperative', 'research', 'private', 'community');

-- =============================================================================
-- CORE USER MANAGEMENT (Multi-Channel)
-- =============================================================================

-- Main users table (shared between Bot channels and LMS)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Authentication (for LMS web app)
    email VARCHAR(255) UNIQUE,
    password_hash VARCHAR(255),
    email_verified BOOLEAN DEFAULT FALSE,

    -- Phone (primary identifier for WhatsApp)
    phone_number VARCHAR(20) UNIQUE,
    phone_verified BOOLEAN DEFAULT FALSE,

    -- Telegram integration
    telegram_id VARCHAR(50) UNIQUE,
    telegram_username VARCHAR(255),

    -- WhatsApp integration (Twilio)
    whatsapp_number VARCHAR(20) UNIQUE,  -- Format: +254XXXXXXXXX
    whatsapp_verified BOOLEAN DEFAULT FALSE,
    whatsapp_opt_in BOOLEAN DEFAULT FALSE,  -- GDPR/consent for WhatsApp
    whatsapp_opt_in_date TIMESTAMPTZ,

    -- Profile information
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    profile_photo_url TEXT,

    -- Location (important for localized advice)
    ward VARCHAR(100) DEFAULT 'Nakuru Town',
    sub_county VARCHAR(100),
    county VARCHAR(100) DEFAULT 'Nakuru',
    gps_latitude DECIMAL(10, 8),
    gps_longitude DECIMAL(11, 8),

    -- Farming profile
    farm_size_acres DECIMAL(10, 2),
    primary_crops TEXT[], -- Array of crop names
    farming_experience_years INTEGER,

    -- Preferences
    preferred_language language_code DEFAULT 'en',
    preferred_platform messaging_platform DEFAULT 'whatsapp',  -- Which channel to use for notifications

    -- Notification preferences
    weather_alerts_enabled BOOLEAN DEFAULT TRUE,
    price_alerts_enabled BOOLEAN DEFAULT TRUE,
    daily_tips_enabled BOOLEAN DEFAULT TRUE,
    course_reminders_enabled BOOLEAN DEFAULT TRUE,

    -- Role and status
    role user_role DEFAULT 'farmer',
    status user_status DEFAULT 'active',

    -- Metadata
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login_at TIMESTAMPTZ,

    -- Last interaction tracking per platform
    last_telegram_interaction TIMESTAMPTZ,
    last_whatsapp_interaction TIMESTAMPTZ,
    last_web_interaction TIMESTAMPTZ,

    -- Onboarding tracking
    onboarding_completed BOOLEAN DEFAULT FALSE,
    onboarding_step INTEGER DEFAULT 0,
    onboarding_platform messaging_platform  -- Which platform they started on
);

-- User sessions (for web, and tracking bot sessions)
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Session info
    session_token VARCHAR(255) UNIQUE NOT NULL,
    platform messaging_platform NOT NULL,
    device_info JSONB,
    ip_address INET,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    last_activity_at TIMESTAMPTZ DEFAULT NOW(),

    -- Status
    is_active BOOLEAN DEFAULT TRUE
);

-- =============================================================================
-- CONVERSATIONS & CHAT HISTORY (Multi-Channel)
-- =============================================================================

-- Conversations (groups of messages across any platform)
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Platform identification
    platform messaging_platform NOT NULL,

    -- Conversation metadata
    title VARCHAR(255), -- Auto-generated from first message
    status conversation_status DEFAULT 'active',

    -- Context
    topic VARCHAR(100), -- 'pest_control', 'planting', 'weather', etc.
    crops_mentioned TEXT[],
    ward_context VARCHAR(100),

    -- Platform-specific conversation IDs
    telegram_chat_id VARCHAR(50),
    whatsapp_conversation_sid VARCHAR(100),  -- Twilio Conversation SID

    -- Stats
    message_count INTEGER DEFAULT 0,
    total_tokens_used INTEGER DEFAULT 0,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_message_at TIMESTAMPTZ
);

-- Individual messages within conversations
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Platform
    platform messaging_platform NOT NULL,

    -- Message content
    role message_role NOT NULL,
    content TEXT NOT NULL,

    -- Media attachments (WhatsApp supports images, audio, etc.)
    media_url TEXT,
    media_type VARCHAR(50),  -- 'image', 'audio', 'video', 'document'
    media_caption TEXT,

    -- For assistant messages - what knowledge was used
    knowledge_sources JSONB, -- [{id, title, score}]

    -- Platform-specific message IDs
    telegram_message_id BIGINT,
    whatsapp_message_sid VARCHAR(100),  -- Twilio Message SID

    -- Delivery status (especially important for WhatsApp)
    status message_status DEFAULT 'sent',
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    failed_reason TEXT,

    -- AI metadata
    model_used VARCHAR(100),
    tokens_used INTEGER,
    response_time_ms INTEGER,

    -- Feedback
    user_rating INTEGER CHECK (user_rating >= 1 AND user_rating <= 5),
    user_feedback TEXT,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Message templates (for WhatsApp approved templates)
CREATE TABLE message_templates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Template identification
    name VARCHAR(100) UNIQUE NOT NULL,  -- 'weather_alert', 'course_reminder'
    platform messaging_platform NOT NULL,

    -- WhatsApp-specific (Twilio template approval)
    whatsapp_template_sid VARCHAR(100),
    whatsapp_approved BOOLEAN DEFAULT FALSE,
    whatsapp_approval_date TIMESTAMPTZ,

    -- Template content
    content_en TEXT NOT NULL,
    content_sw TEXT,
    content_ki TEXT,

    -- Variables (placeholders)
    variables JSONB,  -- [{name: 'farmer_name', position: 1}]

    -- Category
    category VARCHAR(50),  -- 'alert', 'reminder', 'marketing', 'transactional'

    -- Status
    is_active BOOLEAN DEFAULT TRUE,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- LMS - COURSES & LEARNING
-- =============================================================================

-- Courses
CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Basic info
    slug VARCHAR(100) UNIQUE NOT NULL, -- 'seed-saving', 'pest-control'
    title_en VARCHAR(255) NOT NULL,
    title_sw VARCHAR(255),
    description_en TEXT,
    description_sw TEXT,

    -- Course details
    thumbnail_url TEXT,
    level course_level DEFAULT 'beginner',
    estimated_hours DECIMAL(4, 1),

    -- Status
    status course_status DEFAULT 'draft',

    -- Metadata
    tags TEXT[],
    target_crops TEXT[],

    -- Delivery options
    available_on_web BOOLEAN DEFAULT TRUE,
    available_on_telegram BOOLEAN DEFAULT TRUE,
    available_on_whatsapp BOOLEAN DEFAULT TRUE,  -- Bite-sized for WhatsApp

    -- Author
    created_by UUID REFERENCES users(id),

    -- Stats
    enrollment_count INTEGER DEFAULT 0,
    completion_count INTEGER DEFAULT 0,
    average_rating DECIMAL(3, 2),

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    published_at TIMESTAMPTZ
);

-- Course modules (chapters)
CREATE TABLE modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,

    -- Module info
    order_index INTEGER NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_sw VARCHAR(255),
    description_en TEXT,
    description_sw TEXT,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(course_id, order_index)
);

-- Lessons within modules
CREATE TABLE lessons (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID REFERENCES modules(id) ON DELETE CASCADE,

    -- Lesson info
    order_index INTEGER NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_sw VARCHAR(255),

    -- Content
    content_type content_type DEFAULT 'text',
    content_en TEXT,
    content_sw TEXT,
    video_url TEXT,
    audio_url TEXT,

    -- WhatsApp-optimized content (shorter, with media)
    whatsapp_content_en TEXT,  -- Condensed version for WhatsApp delivery
    whatsapp_content_sw TEXT,
    whatsapp_media_url TEXT,   -- Image/audio for WhatsApp lesson

    -- Duration
    estimated_minutes INTEGER DEFAULT 10,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(module_id, order_index)
);

-- Quizzes attached to lessons
CREATE TABLE quizzes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,

    -- Quiz settings
    passing_score INTEGER DEFAULT 70, -- percentage
    max_attempts INTEGER DEFAULT 3,
    time_limit_minutes INTEGER,

    -- WhatsApp quiz delivery
    whatsapp_enabled BOOLEAN DEFAULT TRUE,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Quiz questions
CREATE TABLE quiz_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,

    -- Question
    order_index INTEGER NOT NULL,
    question_en TEXT NOT NULL,
    question_sw TEXT,

    -- Options (JSONB array)
    options JSONB NOT NULL, -- [{text_en, text_sw, is_correct}]

    -- Explanation shown after answer
    explanation_en TEXT,
    explanation_sw TEXT,

    -- Points
    points INTEGER DEFAULT 1
);

-- =============================================================================
-- LMS - ENROLLMENTS & PROGRESS
-- =============================================================================

-- User enrollments in courses
CREATE TABLE enrollments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,

    -- How they enrolled
    enrolled_via messaging_platform,  -- 'telegram', 'whatsapp', 'web'

    -- Status
    status enrollment_status DEFAULT 'active',

    -- Progress
    progress_percentage DECIMAL(5, 2) DEFAULT 0,
    current_lesson_id UUID REFERENCES lessons(id),

    -- Completion
    completed_at TIMESTAMPTZ,
    certificate_id UUID,

    -- Lesson delivery preference (for bot-delivered courses)
    delivery_platform messaging_platform,  -- Which platform to send lessons
    daily_lesson_time TIME,  -- Preferred time for daily lessons

    -- Timestamps
    enrolled_at TIMESTAMPTZ DEFAULT NOW(),
    last_activity_at TIMESTAMPTZ,

    UNIQUE(user_id, course_id)
);

-- Detailed lesson progress
CREATE TABLE lesson_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID REFERENCES enrollments(id) ON DELETE CASCADE,
    lesson_id UUID REFERENCES lessons(id) ON DELETE CASCADE,

    -- How they consumed it
    platform messaging_platform,

    -- Progress
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    time_spent_seconds INTEGER DEFAULT 0,

    -- For video/audio content
    last_position_seconds INTEGER DEFAULT 0,

    UNIQUE(enrollment_id, lesson_id)
);

-- Quiz attempts
CREATE TABLE quiz_attempts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID REFERENCES enrollments(id) ON DELETE CASCADE,
    quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE,

    -- Platform used
    platform messaging_platform,

    -- Attempt info
    attempt_number INTEGER NOT NULL,
    score INTEGER,
    passed BOOLEAN,

    -- Answers (JSONB)
    answers JSONB, -- [{question_id, selected_option, is_correct}]

    -- Timestamps
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    UNIQUE(enrollment_id, quiz_id, attempt_number)
);

-- Certificates
CREATE TABLE certificates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    enrollment_id UUID REFERENCES enrollments(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,

    -- Certificate details
    certificate_number VARCHAR(50) UNIQUE NOT NULL,
    issued_at TIMESTAMPTZ DEFAULT NOW(),

    -- Verification
    verification_url TEXT,
    pdf_url TEXT,

    -- Delivery
    sent_via_telegram BOOLEAN DEFAULT FALSE,
    sent_via_whatsapp BOOLEAN DEFAULT FALSE,
    sent_via_email BOOLEAN DEFAULT FALSE,

    -- Metadata
    final_score DECIMAL(5, 2),
    completion_time_hours DECIMAL(6, 2)
);

-- =============================================================================
-- KNOWLEDGE BASE
-- =============================================================================

-- Indigenous Technical Knowledge and other content
CREATE TABLE knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Identifiers
    external_id VARCHAR(50) UNIQUE, -- 'itk_001', 'crop_maize'

    -- Content
    type knowledge_type NOT NULL,
    title_en VARCHAR(255) NOT NULL,
    title_sw VARCHAR(255),
    title_ki VARCHAR(255),

    -- Full content for embedding
    content TEXT NOT NULL,

    -- Metadata
    category VARCHAR(100),
    crops TEXT[],
    season VARCHAR(50),
    difficulty VARCHAR(50),
    cost VARCHAR(50),

    -- Source attribution
    source_name VARCHAR(255),
    source_location VARCHAR(255),
    source_contact VARCHAR(255),

    -- Validation
    validation_status validation_status DEFAULT 'pending',
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMPTZ,

    -- Vector embedding reference
    pinecone_id VARCHAR(100),
    embedding_model VARCHAR(100),

    -- Tags for filtering
    tags TEXT[],

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- WEATHER & MARKET DATA
-- =============================================================================

-- Weather alerts sent to users
CREATE TABLE weather_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Location
    ward VARCHAR(100) NOT NULL,

    -- Weather data
    temperature DECIMAL(4, 1),
    humidity INTEGER,
    conditions VARCHAR(100),
    wind_speed DECIMAL(4, 1),
    rainfall_mm DECIMAL(6, 2),

    -- Generated advice
    farming_advice JSONB, -- [{type, message, priority}]

    -- Alert details
    alert_message TEXT,
    severity VARCHAR(50), -- 'info', 'warning', 'critical'

    -- Delivery stats per platform
    telegram_recipients INTEGER DEFAULT 0,
    telegram_delivered INTEGER DEFAULT 0,
    whatsapp_recipients INTEGER DEFAULT 0,
    whatsapp_delivered INTEGER DEFAULT 0,

    -- Timestamps
    weather_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Alert delivery tracking
CREATE TABLE alert_deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    alert_id UUID REFERENCES weather_alerts(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Delivery info
    platform messaging_platform NOT NULL,
    message_id VARCHAR(100),  -- Platform message ID

    -- Status
    status message_status DEFAULT 'sent',
    delivered_at TIMESTAMPTZ,
    read_at TIMESTAMPTZ,
    failed_reason TEXT,

    -- Timestamps
    sent_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(alert_id, user_id, platform)
);

-- Market prices
CREATE TABLE market_prices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Commodity
    commodity VARCHAR(100) NOT NULL,
    variety VARCHAR(100),

    -- Price
    price_min DECIMAL(10, 2),
    price_max DECIMAL(10, 2),
    price_avg DECIMAL(10, 2),
    unit VARCHAR(50) DEFAULT 'KES/kg',

    -- Market
    market_name VARCHAR(255),
    ward VARCHAR(100),

    -- Source
    source VARCHAR(255),

    -- Timestamps
    price_date DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(commodity, market_name, price_date)
);

-- =============================================================================
-- ORGANIZATIONS & CONTACTS (For Peggy's data collection)
-- =============================================================================

-- Partner organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Basic info
    name VARCHAR(255) NOT NULL,
    type org_type,
    description TEXT,

    -- Location
    ward VARCHAR(100),
    sub_county VARCHAR(100),
    county VARCHAR(100) DEFAULT 'Nakuru',
    physical_address TEXT,

    -- Contact
    phone VARCHAR(50),
    whatsapp VARCHAR(50),  -- Added WhatsApp
    email VARCHAR(255),
    website VARCHAR(255),

    -- Social
    facebook VARCHAR(255),
    twitter VARCHAR(255),

    -- Focus areas
    focus_areas TEXT[], -- ['crop_production', 'livestock', 'extension']
    target_crops TEXT[],

    -- Partnership status
    is_partner BOOLEAN DEFAULT FALSE,
    partnership_notes TEXT,

    -- Metadata
    data_collected_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Key contacts / Extension officers
CREATE TABLE contacts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,

    -- Personal info
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100),
    title VARCHAR(100), -- 'Extension Officer', 'Director'

    -- Contact
    phone VARCHAR(50),
    email VARCHAR(255),
    whatsapp VARCHAR(50),  -- WhatsApp number

    -- Location
    ward VARCHAR(100),
    sub_county VARCHAR(100),

    -- Expertise
    specialization TEXT[], -- ['maize', 'dairy', 'pest_management']
    years_experience INTEGER,

    -- Availability
    available_for_consultation BOOLEAN DEFAULT TRUE,
    consultation_fee DECIMAL(10, 2),
    preferred_contact_method VARCHAR(50) DEFAULT 'whatsapp',  -- 'phone', 'whatsapp', 'email'

    -- Notes
    notes TEXT,

    -- Metadata
    collected_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents collected
CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    organization_id UUID REFERENCES organizations(id) ON DELETE SET NULL,

    -- Document info
    title VARCHAR(255) NOT NULL,
    description TEXT,
    document_type VARCHAR(100), -- 'pdf', 'report', 'manual', 'guide'

    -- File
    file_url TEXT,
    file_size_bytes BIGINT,

    -- Content (for searchability)
    content_text TEXT, -- Extracted text from PDF

    -- Categorization
    topics TEXT[],
    crops TEXT[],

    -- Source
    source_organization VARCHAR(255),
    publication_date DATE,

    -- Processing status
    is_processed BOOLEAN DEFAULT FALSE, -- Has been vectorized
    pinecone_ids TEXT[], -- Vector IDs if embedded

    -- Metadata
    uploaded_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================================================
-- ANALYTICS & FEEDBACK
-- =============================================================================

-- User feedback on bot responses
CREATE TABLE response_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Platform
    platform messaging_platform,

    -- Feedback
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    was_helpful BOOLEAN,
    feedback_text TEXT,

    -- Categories
    feedback_type VARCHAR(50), -- 'accuracy', 'relevance', 'clarity'

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Feature usage tracking
CREATE TABLE usage_analytics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Event
    event_type VARCHAR(100) NOT NULL, -- 'bot_query', 'course_start', 'lesson_complete'
    event_data JSONB,

    -- Platform context
    platform messaging_platform NOT NULL,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Platform comparison analytics
CREATE TABLE platform_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),

    -- Time period
    metric_date DATE NOT NULL,

    -- Platform
    platform messaging_platform NOT NULL,

    -- Engagement metrics
    active_users INTEGER DEFAULT 0,
    new_users INTEGER DEFAULT 0,
    messages_sent INTEGER DEFAULT 0,
    messages_received INTEGER DEFAULT 0,

    -- Course metrics
    enrollments INTEGER DEFAULT 0,
    lessons_completed INTEGER DEFAULT 0,

    -- Response metrics
    avg_response_time_ms INTEGER,

    -- Timestamps
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(metric_date, platform)
);

-- =============================================================================
-- INDEXES FOR PERFORMANCE
-- =============================================================================

-- Users
CREATE INDEX idx_users_telegram_id ON users(telegram_id);
CREATE INDEX idx_users_whatsapp_number ON users(whatsapp_number);
CREATE INDEX idx_users_phone ON users(phone_number);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_ward ON users(ward);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_preferred_platform ON users(preferred_platform);

-- Sessions
CREATE INDEX idx_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_sessions_platform ON user_sessions(platform);
CREATE INDEX idx_sessions_expires ON user_sessions(expires_at);

-- Conversations
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_platform ON conversations(platform);
CREATE INDEX idx_conversations_created ON conversations(created_at DESC);
CREATE INDEX idx_conversations_whatsapp_sid ON conversations(whatsapp_conversation_sid);

-- Messages
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_platform ON messages(platform);
CREATE INDEX idx_messages_created ON messages(created_at DESC);
CREATE INDEX idx_messages_whatsapp_sid ON messages(whatsapp_message_sid);
CREATE INDEX idx_messages_status ON messages(status);

-- Enrollments
CREATE INDEX idx_enrollments_user ON enrollments(user_id);
CREATE INDEX idx_enrollments_course ON enrollments(course_id);
CREATE INDEX idx_enrollments_status ON enrollments(status);
CREATE INDEX idx_enrollments_platform ON enrollments(delivery_platform);

-- Knowledge base
CREATE INDEX idx_knowledge_type ON knowledge_base(type);
CREATE INDEX idx_knowledge_crops ON knowledge_base USING GIN(crops);
CREATE INDEX idx_knowledge_tags ON knowledge_base USING GIN(tags);

-- Organizations
CREATE INDEX idx_orgs_ward ON organizations(ward);
CREATE INDEX idx_orgs_type ON organizations(type);

-- Market prices
CREATE INDEX idx_prices_commodity ON market_prices(commodity);
CREATE INDEX idx_prices_date ON market_prices(price_date DESC);

-- Alert deliveries
CREATE INDEX idx_alert_deliveries_alert ON alert_deliveries(alert_id);
CREATE INDEX idx_alert_deliveries_user ON alert_deliveries(user_id);
CREATE INDEX idx_alert_deliveries_platform ON alert_deliveries(platform);

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_progress ENABLE ROW LEVEL SECURITY;

-- Users can read/update their own data
CREATE POLICY users_own_data ON users
    FOR ALL USING (auth.uid() = id);

-- Users can only see their own conversations
CREATE POLICY conversations_own ON conversations
    FOR ALL USING (user_id = auth.uid());

-- Users can only see their own messages
CREATE POLICY messages_own ON messages
    FOR ALL USING (
        conversation_id IN (
            SELECT id FROM conversations WHERE user_id = auth.uid()
        )
    );

-- Users can only see their own enrollments
CREATE POLICY enrollments_own ON enrollments
    FOR ALL USING (user_id = auth.uid());

-- =============================================================================
-- FUNCTIONS & TRIGGERS
-- =============================================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to tables
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER courses_updated_at BEFORE UPDATE ON courses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER conversations_updated_at BEFORE UPDATE ON conversations
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Update conversation message count
CREATE OR REPLACE FUNCTION update_conversation_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE conversations SET
        message_count = message_count + 1,
        last_message_at = NEW.created_at,
        updated_at = NOW()
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER message_stats AFTER INSERT ON messages
    FOR EACH ROW EXECUTE FUNCTION update_conversation_stats();

-- Update course enrollment count
CREATE OR REPLACE FUNCTION update_course_enrollment_count()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE courses SET enrollment_count = enrollment_count + 1 WHERE id = NEW.course_id;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE courses SET enrollment_count = enrollment_count - 1 WHERE id = OLD.course_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enrollment_count AFTER INSERT OR DELETE ON enrollments
    FOR EACH ROW EXECUTE FUNCTION update_course_enrollment_count();

-- Update user last interaction by platform
CREATE OR REPLACE FUNCTION update_user_platform_interaction()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.platform = 'telegram' THEN
        UPDATE users SET last_telegram_interaction = NOW() WHERE id = NEW.user_id;
    ELSIF NEW.platform = 'whatsapp' THEN
        UPDATE users SET last_whatsapp_interaction = NOW() WHERE id = NEW.user_id;
    ELSIF NEW.platform = 'web' THEN
        UPDATE users SET last_web_interaction = NOW() WHERE id = NEW.user_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER user_platform_interaction AFTER INSERT ON messages
    FOR EACH ROW EXECUTE FUNCTION update_user_platform_interaction();

-- Generate certificate number
CREATE OR REPLACE FUNCTION generate_certificate_number()
RETURNS TRIGGER AS $$
BEGIN
    NEW.certificate_number = 'SS-' || TO_CHAR(NOW(), 'YYYY') || '-' ||
        LPAD(NEXTVAL('certificate_seq')::TEXT, 6, '0');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE SEQUENCE IF NOT EXISTS certificate_seq START 1;

CREATE TRIGGER certificate_number BEFORE INSERT ON certificates
    FOR EACH ROW EXECUTE FUNCTION generate_certificate_number();

-- =============================================================================
-- HELPER FUNCTIONS
-- =============================================================================

-- Find or create user by WhatsApp number
CREATE OR REPLACE FUNCTION find_or_create_whatsapp_user(
    p_whatsapp_number VARCHAR(20),
    p_name VARCHAR(100) DEFAULT 'Farmer'
)
RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Try to find existing user
    SELECT id INTO v_user_id FROM users WHERE whatsapp_number = p_whatsapp_number;

    -- Create new user if not found
    IF v_user_id IS NULL THEN
        INSERT INTO users (whatsapp_number, first_name, whatsapp_verified, whatsapp_opt_in, onboarding_platform)
        VALUES (p_whatsapp_number, p_name, TRUE, TRUE, 'whatsapp')
        RETURNING id INTO v_user_id;
    END IF;

    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql;

-- Find or create user by Telegram ID
CREATE OR REPLACE FUNCTION find_or_create_telegram_user(
    p_telegram_id VARCHAR(50),
    p_username VARCHAR(255) DEFAULT NULL,
    p_first_name VARCHAR(100) DEFAULT 'Farmer'
)
RETURNS UUID AS $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Try to find existing user
    SELECT id INTO v_user_id FROM users WHERE telegram_id = p_telegram_id;

    -- Create new user if not found
    IF v_user_id IS NULL THEN
        INSERT INTO users (telegram_id, telegram_username, first_name, onboarding_platform)
        VALUES (p_telegram_id, p_username, p_first_name, 'telegram')
        RETURNING id INTO v_user_id;
    END IF;

    RETURN v_user_id;
END;
$$ LANGUAGE plpgsql;

-- Get user's preferred notification platform
CREATE OR REPLACE FUNCTION get_user_notification_channel(p_user_id UUID)
RETURNS messaging_platform AS $$
DECLARE
    v_platform messaging_platform;
    v_has_telegram BOOLEAN;
    v_has_whatsapp BOOLEAN;
BEGIN
    SELECT
        preferred_platform,
        telegram_id IS NOT NULL,
        whatsapp_number IS NOT NULL
    INTO v_platform, v_has_telegram, v_has_whatsapp
    FROM users WHERE id = p_user_id;

    -- Return preferred if available, otherwise fallback
    IF v_platform = 'whatsapp' AND v_has_whatsapp THEN
        RETURN 'whatsapp';
    ELSIF v_platform = 'telegram' AND v_has_telegram THEN
        RETURN 'telegram';
    ELSIF v_has_whatsapp THEN
        RETURN 'whatsapp';
    ELSIF v_has_telegram THEN
        RETURN 'telegram';
    ELSE
        RETURN 'web';
    END IF;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- INITIAL DATA
-- =============================================================================

-- Insert message templates for WhatsApp
INSERT INTO message_templates (name, platform, content_en, content_sw, category) VALUES
('welcome', 'whatsapp', 'Habari {{1}}! Welcome to ShamabSmart - your AI farming advisor for Nakuru County. Reply with any farming question!', 'Habari {{1}}! Karibu ShamabSmart - mshauri wako wa kilimo wa AI kwa Kaunti ya Nakuru. Jibu na swali lolote la kilimo!', 'transactional'),
('weather_alert', 'whatsapp', '🌤️ Weather Alert for {{1}}:\n{{2}}\n\nFarming Advice:\n{{3}}', '🌤️ Tahadhari ya Hali ya Hewa kwa {{1}}:\n{{2}}\n\nUshauri wa Kilimo:\n{{3}}', 'alert'),
('course_reminder', 'whatsapp', '📚 Hi {{1}}! Continue your course "{{2}}" - you''re {{3}}% complete. Reply LEARN to continue.', '📚 Habari {{1}}! Endelea na kozi yako "{{2}}" - umekamilisha {{3}}%. Jibu JIFUNZE kuendelea.', 'reminder'),
('lesson_complete', 'whatsapp', '✅ Great job {{1}}! You completed "{{2}}". {{3}} more lessons to go!', '✅ Vizuri sana {{1}}! Umekamilisha "{{2}}". Masomo {{3}} yamebaki!', 'transactional'),
('certificate', 'whatsapp', '🎓 Congratulations {{1}}! You completed "{{2}}"! Your certificate: {{3}}', '🎓 Hongera {{1}}! Umekamilisha "{{2}}"! Cheti chako: {{3}}', 'transactional');

-- Insert Nakuru organizations
INSERT INTO organizations (name, type, description, ward, county, focus_areas) VALUES
('Nakuru County Agriculture Department', 'government', 'County agricultural extension services', 'Nakuru Town', 'Nakuru', ARRAY['extension', 'crop_production', 'livestock']),
('KALRO Njoro', 'research', 'Kenya Agricultural and Livestock Research Organization - Njoro Center', 'Njoro', 'Nakuru', ARRAY['research', 'seed_production', 'crop_breeding']),
('Egerton University - Agriculture', 'research', 'Agricultural research and training', 'Njoro', 'Nakuru', ARRAY['research', 'training', 'extension']);

-- Insert sample courses
INSERT INTO courses (slug, title_en, title_sw, description_en, level, estimated_hours, status, tags, available_on_whatsapp) VALUES
('seed-saving', 'Seed Saving Basics', 'Misingi ya Kuhifadhi Mbegu', 'Learn traditional and modern techniques for saving seeds from your harvest', 'beginner', 2.5, 'published', ARRAY['seeds', 'traditional', 'storage'], TRUE),
('pest-control', 'Natural Pest Control', 'Kudhibiti Wadudu Kiasili', 'Indigenous and organic methods to protect your crops from pests', 'beginner', 2.0, 'published', ARRAY['pests', 'organic', 'itk'], TRUE),
('soil-health', 'Soil Health & Regeneration', 'Afya ya Udongo na Ufufuaji', 'Build fertile, living soil using natural methods', 'intermediate', 3.0, 'published', ARRAY['soil', 'composting', 'organic'], TRUE),
('climate-smart', 'Climate-Smart Farming', 'Kilimo Kinachostahimili Hali ya Hewa', 'Adapt your farming practices to changing weather patterns', 'intermediate', 3.5, 'published', ARRAY['climate', 'water', 'resilience'], TRUE);

-- =============================================================================
-- VIEWS FOR ANALYTICS
-- =============================================================================

-- User engagement by platform
CREATE VIEW user_engagement_by_platform AS
SELECT
    platform,
    COUNT(DISTINCT user_id) as unique_users,
    COUNT(*) as total_messages,
    AVG(CASE WHEN role = 'assistant' THEN response_time_ms END) as avg_response_time
FROM messages
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY platform;

-- Daily active users by platform
CREATE VIEW daily_active_users AS
SELECT
    DATE(created_at) as date,
    platform,
    COUNT(DISTINCT user_id) as active_users
FROM messages
WHERE created_at > NOW() - INTERVAL '30 days'
GROUP BY DATE(created_at), platform
ORDER BY date DESC;

COMMIT;
