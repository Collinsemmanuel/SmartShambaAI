// SQLite database initialization for ShambaSmart Mobile
// Provides offline data storage using expo-sqlite v16 async API

import * as SQLite from 'expo-sqlite';
import { ALL_SCHEMAS } from './db-schema';

// Database instance (singleton)
let dbInstance: SQLite.SQLiteDatabase | null = null;

/**
 * Get or create the database instance
 * Uses the modern expo-sqlite async API
 */
export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    return dbInstance;
  }

  // Open database using the async API (expo-sqlite v16+)
  dbInstance = await SQLite.openDatabaseAsync('shambasmart.db');
  return dbInstance;
}

/**
 * Initialize the database with all required tables
 * Should be called once at app startup
 */
export async function initDatabase(): Promise<void> {
  const db = await getDatabase();

  // Execute all schema creation statements
  for (const schema of ALL_SCHEMAS) {
    await db.execAsync(schema);
  }

  console.log('ShambaSmart database initialized successfully');
}

/**
 * Close the database connection
 * Call this when app is terminating if needed
 */
export async function closeDatabase(): Promise<void> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
}

/**
 * Execute a raw SQL query with parameters
 * Returns all matching rows
 */
export async function query<T>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T[]> {
  const db = await getDatabase();
  return await db.getAllAsync<T>(sql, params);
}

/**
 * Execute a single SQL statement (INSERT, UPDATE, DELETE)
 * Returns the result with lastInsertRowId and changes count
 */
export async function execute(
  sql: string,
  params: (string | number | null)[] = []
): Promise<SQLite.SQLiteRunResult> {
  const db = await getDatabase();
  return await db.runAsync(sql, params);
}

/**
 * Get a single row from a query
 * Returns null if no matching row found
 */
export async function getFirst<T>(
  sql: string,
  params: (string | number | null)[] = []
): Promise<T | null> {
  const db = await getDatabase();
  return await db.getFirstAsync<T>(sql, params);
}

// Export the database getter for direct access when needed
export { dbInstance as db };
