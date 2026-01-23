#!/usr/bin/env node
/**
 * Database Migration Runner via Supabase REST API
 * Uses the Supabase Management API to execute SQL
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
require('dotenv').config({ path: path.join(__dirname, '../shambasmart-api/.env') });

const SUPABASE_URL = process.env.SUPABASE_URL || 'https://wuiwnxleszqqpgpakhsi.supabase.co';
const SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

if (!SERVICE_KEY) {
  console.error('Missing SUPABASE_SERVICE_KEY');
  process.exit(1);
}

// Migration files
const migrations = [
  { name: '001_community_facilities.sql', path: '../database/migrations/001_community_facilities.sql' },
  { name: '002_seed_facilities_data.sql', path: '../database/migrations/002_seed_facilities_data.sql' }
];

function makeRequest(method, endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(endpoint, SUPABASE_URL);

    const options = {
      hostname: url.hostname,
      port: 443,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SERVICE_KEY}`,
        'apikey': SERVICE_KEY,
        'Prefer': 'return=minimal'
      }
    };

    if (data) {
      options.headers['Content-Length'] = Buffer.byteLength(JSON.stringify(data));
    }

    const req = https.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: body
        });
      });
    });

    req.on('error', reject);

    if (data) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

// Split SQL into executable statements
function splitSqlStatements(sql) {
  // Remove comments and split by semicolons, handling functions
  const statements = [];
  let current = '';
  let inFunction = false;
  let dollarQuote = null;

  const lines = sql.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();

    // Skip pure comment lines
    if (trimmed.startsWith('--') && !current.trim()) {
      continue;
    }

    current += line + '\n';

    // Check for dollar quote start/end
    const dollarMatch = line.match(/\$([a-zA-Z_]*)\$/g);
    if (dollarMatch) {
      for (const match of dollarMatch) {
        if (dollarQuote === null) {
          dollarQuote = match;
        } else if (dollarQuote === match) {
          dollarQuote = null;
        }
      }
    }

    // If we're not in a dollar quote and line ends with semicolon
    if (dollarQuote === null && trimmed.endsWith(';')) {
      const stmt = current.trim();
      if (stmt && !stmt.startsWith('--')) {
        statements.push(stmt);
      }
      current = '';
    }
  }

  // Add any remaining content
  if (current.trim()) {
    statements.push(current.trim());
  }

  return statements;
}

async function executeSql(sql, description = '') {
  // Use the pg_query endpoint via RPC or direct REST
  // Supabase allows SQL execution via postgres functions

  try {
    // Try using rpc endpoint with a custom function
    // First, let's try direct table operations to test connection
    const response = await makeRequest('POST', '/rest/v1/rpc/exec_sql', {
      query: sql
    });

    if (response.status === 200 || response.status === 204) {
      return { success: true };
    } else if (response.status === 404) {
      // exec_sql function doesn't exist - this is expected
      return { success: false, error: 'exec_sql function not available' };
    } else {
      return { success: false, error: response.body };
    }
  } catch (err) {
    return { success: false, error: err.message };
  }
}

async function testConnection() {
  console.log('🔗 Testing Supabase connection...');

  try {
    const response = await makeRequest('GET', '/rest/v1/users?select=count&limit=1');

    if (response.status === 200 || response.status === 406) {
      console.log('✅ Connection successful');
      return true;
    } else if (response.status === 401) {
      console.log('❌ Authentication failed - check SERVICE_KEY');
      return false;
    } else {
      console.log(`⚠️  Unexpected response: ${response.status}`);
      console.log(response.body);
      return true; // Continue anyway
    }
  } catch (err) {
    console.log('❌ Connection error:', err.message);
    return false;
  }
}

async function main() {
  console.log('🚀 ShambaSmart Migration Runner (REST API)');
  console.log('==========================================');
  console.log(`📍 Target: ${SUPABASE_URL}`);

  const connected = await testConnection();
  if (!connected) {
    process.exit(1);
  }

  console.log('\n⚠️  Note: Supabase REST API cannot execute DDL statements directly.');
  console.log('   DDL statements must be run via the Supabase Dashboard SQL Editor.\n');

  // Generate combined SQL file for manual execution
  console.log('📄 Generating combined migration file...');

  let combinedSql = '-- =============================================================================\n';
  combinedSql += '-- SHAMBASMART COMBINED MIGRATION\n';
  combinedSql += '-- Generated: ' + new Date().toISOString() + '\n';
  combinedSql += '-- Run this in Supabase Dashboard SQL Editor\n';
  combinedSql += '-- =============================================================================\n\n';

  for (const migration of migrations) {
    const fullPath = path.join(__dirname, migration.path);
    if (fs.existsSync(fullPath)) {
      console.log(`   ✓ Including: ${migration.name}`);
      combinedSql += `-- ============ ${migration.name} ============\n\n`;
      combinedSql += fs.readFileSync(fullPath, 'utf8');
      combinedSql += '\n\n';
    } else {
      console.log(`   ✗ Not found: ${migration.name}`);
    }
  }

  const outputPath = path.join(__dirname, '../database/migrations/COMBINED_MIGRATION.sql');
  fs.writeFileSync(outputPath, combinedSql);

  console.log(`\n✅ Combined migration saved to: database/migrations/COMBINED_MIGRATION.sql`);
  console.log('\n📝 To apply the migration:');
  console.log('   1. Open: https://supabase.com/dashboard/project/wuiwnxleszqqpgpakhsi/sql/new');
  console.log('   2. Copy the contents of COMBINED_MIGRATION.sql');
  console.log('   3. Paste and click "Run"\n');

  // Also print a curl command for potential API execution
  console.log('📋 Alternatively, copy this SQL to run in Dashboard:\n');
  console.log('   File location: database/migrations/COMBINED_MIGRATION.sql');
  console.log(`   File size: ${(combinedSql.length / 1024).toFixed(1)} KB\n`);
}

main().catch(console.error);
