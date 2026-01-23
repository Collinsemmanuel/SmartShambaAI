#!/usr/bin/env node
/**
 * Database Migration Runner - IPv4 forced
 */

const { Client } = require('pg');
const dns = require('dns');
const fs = require('fs');
const path = require('path');

// Force IPv4
dns.setDefaultResultOrder('ipv4first');

require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Try different connection configs
const configs = [
  {
    name: 'Session Pooler (IPv4)',
    host: 'aws-0-eu-west-1.pooler.supabase.com',
    port: 5432,
    database: 'postgres',
    user: 'postgres.wuiwnxleszqqpgpakhsi',
    password: process.env.POSTGRES_PASSWORD || 'ycZ2mbyyUAgnHJxu',
    ssl: { rejectUnauthorized: false }
  },
  {
    name: 'Transaction Pooler',
    host: 'aws-0-eu-west-1.pooler.supabase.com',
    port: 6543,
    database: 'postgres',
    user: 'postgres.wuiwnxleszqqpgpakhsi',
    password: process.env.POSTGRES_PASSWORD || 'ycZ2mbyyUAgnHJxu',
    ssl: { rejectUnauthorized: false }
  }
];

const migrations = [
  '../database/migrations/001_community_facilities.sql',
  '../database/migrations/002_seed_facilities_data.sql'
];

async function tryConnect(config) {
  const client = new Client(config);
  try {
    await client.connect();
    return client;
  } catch (err) {
    console.log(`   ❌ ${config.name}: ${err.message}`);
    return null;
  }
}

async function runMigration(client, filePath) {
  const fullPath = path.join(__dirname, filePath);
  console.log(`\n📄 Running: ${path.basename(filePath)}`);

  if (!fs.existsSync(fullPath)) {
    console.error(`   ❌ File not found`);
    return false;
  }

  const sql = fs.readFileSync(fullPath, 'utf8');

  try {
    await client.query(sql);
    console.log(`   ✅ Success`);
    return true;
  } catch (err) {
    if (err.message.includes('already exists')) {
      console.log(`   ⚠️  Already exists (continuing)`);
      return true;
    }
    console.error(`   ❌ Error: ${err.message}`);
    return false;
  }
}

async function main() {
  console.log('🚀 ShambaSmart Migration Runner (IPv4)');
  console.log('======================================\n');

  let client = null;

  // Try each connection config
  for (const config of configs) {
    console.log(`🔗 Trying: ${config.name}...`);
    client = await tryConnect(config);
    if (client) {
      console.log(`   ✅ Connected via ${config.name}`);
      break;
    }
  }

  if (!client) {
    console.log('\n❌ All connection methods failed.');
    console.log('\n📝 Please run the migration manually:');
    console.log('   1. Open: https://supabase.com/dashboard/project/wuiwnxleszqqpgpakhsi/sql/new');
    console.log('   2. Upload or paste: database/migrations/COMBINED_MIGRATION.sql');
    console.log('   3. Click "Run"');
    process.exit(1);
  }

  // Run migrations
  let success = 0, failed = 0;

  for (const migration of migrations) {
    if (await runMigration(client, migration)) {
      success++;
    } else {
      failed++;
    }
  }

  // Verify
  console.log('\n🔍 Verifying tables...');
  try {
    const result = await client.query(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public'
      AND table_name IN ('facilities', 'cooperatives', 'flocca_projects', 'wards')
    `);
    result.rows.forEach(r => console.log(`   ✓ ${r.table_name}`));
  } catch (e) {
    console.log('   Could not verify tables');
  }

  console.log(`\n📊 Summary: ${success} succeeded, ${failed} failed`);

  await client.end();
}

main().catch(console.error);
