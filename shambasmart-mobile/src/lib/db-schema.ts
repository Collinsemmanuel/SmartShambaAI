// SQLite database schema for ShambaSmart Mobile
// Defines the local offline cache structure

/**
 * Farmers table schema
 * Stores farmer profile data for offline access
 * synced_at tracks when the record was last synchronized with Supabase
 */
export const FARMERS_SCHEMA = `
  CREATE TABLE IF NOT EXISTS farmers (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    phone TEXT,
    latitude REAL,
    longitude REAL,
    sub_county TEXT,
    farm_size_acres REAL,
    crops TEXT,  -- JSON array
    livestock TEXT,  -- JSON array
    years_farming INTEGER,
    profile_photo_url TEXT,
    profile_completion INTEGER DEFAULT 0,
    created_at TEXT,
    updated_at TEXT,
    synced_at TEXT
  )
`;

/**
 * Sync queue table for offline operations
 * Stores pending changes to sync when online
 */
export const SYNC_QUEUE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    operation TEXT NOT NULL,  -- 'INSERT', 'UPDATE', 'DELETE'
    payload TEXT NOT NULL,  -- JSON data
    created_at TEXT NOT NULL,
    retry_count INTEGER DEFAULT 0
  )
`;

/**
 * App metadata table for tracking sync status
 */
export const METADATA_SCHEMA = `
  CREATE TABLE IF NOT EXISTS app_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`;

/**
 * All schemas to initialize
 */
export const ALL_SCHEMAS = [
  FARMERS_SCHEMA,
  SYNC_QUEUE_SCHEMA,
  METADATA_SCHEMA,
];
