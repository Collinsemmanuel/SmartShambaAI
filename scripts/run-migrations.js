#!/usr/bin/env node
/**
 * Database Migration Runner
 * Runs SQL migrations against Supabase PostgreSQL database using pg driver
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Database connection - try direct connection first
const connectionConfig = {
  host: 'db.wuiwnxleszqqpgpakhsi.supabase.co',
  port: 5432,
  database: 'postgres',
  user: 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'ycZ2mbyyUAgnHJxu',
  ssl: { rejectUnauthorized: false }
};

// Migration files to run
const migrations = [
  '../database/migrations/001_community_facilities.sql',
  '../database/migrations/002_seed_facilities_data.sql'
];

async function runMigration(client, filePath) {
  const fullPath = path.join(__dirname, filePath);
  console.log(`\n📄 Running migration: ${path.basename(filePath)}`);

  if (!fs.existsSync(fullPath)) {
    console.error(`   ❌ File not found: ${fullPath}`);
    return false;
  }

  let sql = fs.readFileSync(fullPath, 'utf8');

  try {
    // Execute the entire SQL file
    await client.query(sql);
    console.log(`   ✅ Migration completed successfully`);
    return true;
  } catch (err) {
    console.error(`   ❌ Migration failed:`, err.message);
    if (err.position) {
      // Show context around the error
      const lines = sql.split('\n');
      let charCount = 0;
      for (let i = 0; i < lines.length; i++) {
        charCount += lines[i].length + 1;
        if (charCount >= parseInt(err.position)) {
          console.error(`   📍 Error near line ${i + 1}: ${lines[i].substring(0, 80)}...`);
          break;
        }
      }
    }
    return false;
  }
}

async function checkIfMigrationNeeded(client) {
  // Check if facilities table already exists
  try {
    const result = await client.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_name = 'facilities'
      );
    `);
    return !result.rows[0].exists;
  } catch (err) {
    return true;
  }
}

async function main() {
  console.log('🚀 ShambaSmart Database Migration Runner');
  console.log('=========================================');
  console.log(`📍 Target: ${connectionConfig.host}:${connectionConfig.port}/${connectionConfig.database}`);

  const client = new Client(connectionConfig);

  try {
    // Connect to database
    console.log('\n⏳ Connecting to database...');
    await client.connect();
    console.log('✅ Connected to database');

    // Check if migration is needed
    const needsMigration = await checkIfMigrationNeeded(client);
    if (!needsMigration) {
      console.log('\n⚠️  Facilities table already exists. Checking for updates...');
    }

    // Run migrations
    let successCount = 0;
    let failCount = 0;

    for (const migration of migrations) {
      const success = await runMigration(client, migration);
      if (success) {
        successCount++;
      } else {
        failCount++;
        // Continue anyway - some errors might be "already exists"
      }
    }

    console.log('\n=========================================');
    console.log(`📊 Migration Summary:`);
    console.log(`   ✅ Successful: ${successCount}`);
    console.log(`   ❌ Failed: ${failCount}`);

    // Verify tables were created
    console.log('\n🔍 Verifying created tables...');
    const tableCheck = await client.query(`
      SELECT table_name
      FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('facilities', 'cooperatives', 'flocca_projects', 'wards', 'facility_bookings')
      ORDER BY table_name;
    `);

    console.log('   Found tables:');
    tableCheck.rows.forEach(row => {
      console.log(`   ✓ ${row.table_name}`);
    });

    // Count records in key tables
    console.log('\n📊 Record counts:');
    const tables = ['facilities', 'cooperatives', 'flocca_projects', 'wards', 'extension_officers'];
    for (const table of tables) {
      try {
        const count = await client.query(`SELECT COUNT(*) FROM ${table}`);
        console.log(`   ${table}: ${count.rows[0].count} records`);
      } catch (e) {
        console.log(`   ${table}: table not found`);
      }
    }

  } catch (err) {
    console.error('\n❌ Database error:', err.message);
    process.exit(1);
  } finally {
    await client.end();
    console.log('\n✅ Database connection closed');
  }
}

main().catch(console.error);
