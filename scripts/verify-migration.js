#!/usr/bin/env node
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: require('path').join(__dirname, '../shambasmart-api/.env') });

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function verify() {
  console.log('🔍 Verifying Migration...\n');

  const tables = ['facilities', 'cooperatives', 'flocca_projects', 'wards', 'extension_officers'];

  for (const table of tables) {
    try {
      const { data, error, count } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

      if (error) {
        console.log(`❌ ${table}: ${error.message}`);
      } else {
        console.log(`✅ ${table}: ${count} records`);
      }
    } catch (e) {
      console.log(`❌ ${table}: ${e.message}`);
    }
  }

  // Show some sample data
  console.log('\n📊 Sample Facilities:');
  const { data: facilities } = await supabase
    .from('facilities')
    .select('code, name, type, ward, status')
    .limit(5);

  if (facilities) {
    facilities.forEach(f => {
      console.log(`   ${f.code} | ${f.name} | ${f.type} | ${f.ward} | ${f.status}`);
    });
  }

  console.log('\n📊 FLLoCA Projects:');
  const { data: projects } = await supabase
    .from('flocca_projects')
    .select('project_code, name, status, progress_percentage')
    .limit(5);

  if (projects) {
    projects.forEach(p => {
      console.log(`   ${p.project_code.slice(-15)} | ${p.name.slice(0, 30)} | ${p.status} | ${p.progress_percentage}%`);
    });
  }
}

verify().catch(console.error);
