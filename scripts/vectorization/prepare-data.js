/**
 * ShamabSmart Data Preparation Script
 *
 * This script reads all knowledge data files (ITK practices, crop guides, climate data)
 * and prepares them for embedding by creating text representations optimized for
 * semantic search.
 *
 * Output: data/processed/all-knowledge-for-embedding.json
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

// Paths
const DATA_DIR = path.join(__dirname, '../../data');
const OUTPUT_FILE = path.join(DATA_DIR, 'processed/all-knowledge-for-embedding.json');

// Ensure output directory exists
const outputDir = path.dirname(OUTPUT_FILE);
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

/**
 * Prepare ITK practice for embedding
 * Creates rich text that captures the essence of the practice
 */
function prepareITKPractice(data) {
  const textParts = [
    `Title: ${data.title_english}`,
    data.title_swahili ? `Swahili: ${data.title_swahili}` : '',
    data.title_kikuyu ? `Kikuyu: ${data.title_kikuyu}` : '',
    `\nDescription: ${data.description}`,
    `\nCategory: ${data.category}`,
    `Crops: ${data.crops.join(', ')}`,
    `Season: ${data.season}`,
    `Difficulty: ${data.difficulty}`,
    `Cost: ${data.cost}`,
    `\nMaterials Needed:\n${data.materials_needed.map(m => `- ${m}`).join('\n')}`,
    `\nSteps:\n${data.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`,
    `\nExpected Results: ${data.expected_results}`,
    data.time_to_results ? `Time to Results: ${data.time_to_results}` : '',
    data.warnings ? `\nWarnings: ${data.warnings}` : '',
    data.scientific_basis ? `\nScientific Basis: ${data.scientific_basis}` : '',
    `\nSource: ${data.source_name} from ${data.source_location}`
  ];

  return {
    id: data.id,
    text: textParts.filter(Boolean).join('\n').trim(),
    metadata: {
      type: 'indigenous_knowledge',
      title_en: data.title_english,
      title_sw: data.title_swahili || '',
      category: data.category,
      crops: data.crops,
      season: data.season,
      difficulty: data.difficulty,
      cost: data.cost,
      source: data.source_name,
      location: data.source_location,
      validation_status: data.validation_status,
      tags: data.tags || []
    }
  };
}

/**
 * Prepare crop guide for embedding
 * Creates comprehensive text covering all aspects of the crop
 */
function prepareCropGuide(data) {
  // Build variety descriptions
  const varietyText = data.varieties_for_nakuru.map(v =>
    `${v.name} (${v.type}): ${v.maturity_days} days, ${v.yield_per_acre_bags || v.yield_per_acre_tonnes || v.yield_per_acre_kg} yield, ${v.special_notes}`
  ).join('\n');

  // Build pest information
  const pestText = data.common_pests.map(p =>
    `${p.pest}: ${p.symptoms}. Control: ${p.indigenous_control ? `ITK methods available (${p.indigenous_control.join(', ')})` : 'See guide'}`
  ).join('\n');

  // Build disease information
  const diseaseText = data.common_diseases.map(d =>
    `${d.disease}: ${d.symptoms}. Management: ${d.management}`
  ).join('\n');

  const textParts = [
    `Crop: ${data.common_name}`,
    `Swahili: ${data.swahili_name}`,
    data.kikuyu_name ? `Kikuyu: ${data.kikuyu_name}` : '',
    `\n${data.description}`,
    `\nVarieties for Nakuru County:\n${varietyText}`,
    `\nPlanting Calendar:`,
    data.planting_calendar.long_rains ?
      `Long Rains: Plant ${data.planting_calendar.long_rains.optimal_planting || data.planting_calendar.long_rains.planting_window_start + ' to ' + data.planting_calendar.long_rains.planting_window_end}` : '',
    data.planting_calendar.short_rains ?
      `Short Rains: Plant ${data.planting_calendar.short_rains.optimal_planting || data.planting_calendar.short_rains.planting_window_start + ' to ' + data.planting_calendar.short_rains.planting_window_end}` : '',
    `\nSoil Requirements: ${data.soil_requirements.preferred_soil}, pH ${data.soil_requirements.ph_range}`,
    `\nCommon Pests:\n${pestText}`,
    `\nCommon Diseases:\n${diseaseText}`,
    data.seed_saving ? `\nSeed Saving: ${data.seed_saving.can_save_seeds ? 'Yes - ' + (data.seed_saving.selection || '') : 'Not recommended'}` : '',
    `\nRelated ITK Practices: ${data.related_itk_practices ? data.related_itk_practices.join(', ') : 'None specified'}`
  ];

  return {
    id: `crop_${data.crop_id}`,
    text: textParts.filter(Boolean).join('\n').trim(),
    metadata: {
      type: 'crop_guide',
      crop_id: data.crop_id,
      title_en: data.common_name,
      title_sw: data.swahili_name,
      crops: [data.crop_id],
      season: 'all_year',
      tags: data.tags || []
    }
  };
}

/**
 * Prepare extension services data for embedding
 * Creates searchable entries for agricultural offices, vets, and agrovets
 */
function prepareExtensionServices(extensionData) {
  const results = [];

  // County headquarters entry
  if (extensionData.county_headquarters) {
    const hq = extensionData.county_headquarters;
    const textParts = [
      `Nakuru County Agriculture Department - Main Office`,
      `Address: ${hq.address}`,
      `P.O. Box: ${hq.po_box}`,
      `Phone: ${hq.phone.join(', ')}`,
      `Email: ${hq.email}`,
      `Website: ${hq.website}`,
      `Office Hours: ${hq.office_hours}`,
      `\nLeadership:`,
      `- Governor: ${hq.leadership.governor}`,
      `- CECM Agriculture: ${hq.leadership.cecm_agriculture.name}`,
      `- Chief Officer Livestock: ${hq.leadership.chief_officer_livestock.name}`,
      `\nServices Offered:`,
      hq.services.map(s => `- ${s}`).join('\n')
    ];

    results.push({
      id: 'ext_county_hq',
      text: textParts.filter(Boolean).join('\n').trim(),
      metadata: {
        type: 'extension_service',
        title_en: 'Nakuru County Agriculture Department Headquarters',
        location: 'Nakuru Town',
        service_type: 'government',
        tags: ['agriculture', 'livestock', 'extension', 'county_government', 'nakuru']
      }
    });
  }

  // Sub-county offices
  if (extensionData.sub_county_offices) {
    for (const office of extensionData.sub_county_offices) {
      const textParts = [
        `Agricultural Extension Office - ${office.sub_county} Sub-County`,
        office.po_box ? `P.O. Box: ${office.po_box}` : '',
        office.postal_code ? `Postal Code: ${office.postal_code}` : '',
      ];

      if (office.district_agricultural_officer) {
        const dao = office.district_agricultural_officer;
        textParts.push(`\nDistrict Agricultural Officer: ${dao.name}`);
        if (dao.phone) textParts.push(`Phone: ${dao.phone}`);
        if (dao.email) textParts.push(`Email: ${dao.email}`);
      }

      if (office.notes) {
        textParts.push(`\nNote: ${office.notes}`);
      }

      textParts.push(`\nFor agricultural extension services in ${office.sub_county}, contact this office for:`);
      textParts.push(`- Crop farming advice`);
      textParts.push(`- Soil testing referrals`);
      textParts.push(`- Pest and disease management`);
      textParts.push(`- Training and workshops`);
      textParts.push(`- Farm inputs information`);

      results.push({
        id: `ext_${office.sub_county.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
        text: textParts.filter(Boolean).join('\n').trim(),
        metadata: {
          type: 'extension_service',
          title_en: `${office.sub_county} Agricultural Extension Office`,
          location: office.sub_county,
          service_type: 'government',
          tags: ['agriculture', 'extension', 'sub_county', office.sub_county.toLowerCase()]
        }
      });
    }
  }

  // Research institutions
  if (extensionData.research_institutions) {
    for (const inst of extensionData.research_institutions) {
      const textParts = [
        inst.name,
        `Type: ${inst.type}`,
        `Location: ${inst.location}`,
        inst.po_box ? `P.O. Box: ${inst.po_box}` : '',
        inst.phone ? `Phone: ${inst.phone}` : '',
        inst.email ? `Email: ${inst.email}` : '',
        `\nSpecialization:`,
        inst.specialization.map(s => `- ${s}`).join('\n'),
        inst.notes ? `\nNote: ${inst.notes}` : ''
      ];

      results.push({
        id: `research_${inst.name.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 30)}`,
        text: textParts.filter(Boolean).join('\n').trim(),
        metadata: {
          type: 'extension_service',
          title_en: inst.name,
          location: 'Naivasha',
          service_type: 'research',
          tags: ['research', 'kalro', 'dairy', 'livestock', 'naivasha']
        }
      });
    }
  }

  // National support contacts
  if (extensionData.national_support_contacts) {
    const national = extensionData.national_support_contacts;

    if (national.kalro_headquarters) {
      const kalro = national.kalro_headquarters;
      results.push({
        id: 'national_kalro',
        text: [
          `${kalro.name} - National Headquarters`,
          `Address: ${kalro.address}`,
          `P.O. Box: ${kalro.po_box}`,
          `Phone: ${kalro.phone}`,
          `Call Center: ${kalro.call_center}`,
          `Toll-Free Farmer Helpline: ${kalro.toll_free}`,
          `\nServices:`,
          kalro.services.map(s => `- ${s}`).join('\n'),
          `\nCall the toll-free number ${kalro.toll_free} for free agricultural advice!`
        ].join('\n'),
        metadata: {
          type: 'extension_service',
          title_en: 'KALRO National Farmer Helpline',
          location: 'National',
          service_type: 'research',
          tags: ['kalro', 'research', 'helpline', 'toll_free', 'national']
        }
      });
    }

    if (national.directorate_veterinary_services) {
      const dvs = national.directorate_veterinary_services;
      results.push({
        id: 'national_dvs',
        text: [
          dvs.name,
          `Website: ${dvs.website}`,
          `\nServices:`,
          dvs.services.map(s => `- ${s}`).join('\n')
        ].join('\n'),
        metadata: {
          type: 'extension_service',
          title_en: 'Directorate of Veterinary Services',
          location: 'National',
          service_type: 'government',
          tags: ['veterinary', 'government', 'animal_health', 'national']
        }
      });
    }
  }

  // Agripreneurs program
  if (extensionData.agripreneurs_program) {
    const prog = extensionData.agripreneurs_program;
    results.push({
      id: 'ext_agripreneurs',
      text: [
        `Nakuru County Agripreneurs Program`,
        prog.description,
        `Coverage: ${prog.coverage}`,
        `\nRoles of Agripreneurs:`,
        prog.role.map(r => `- ${r}`).join('\n'),
        `\nContact your local agricultural extension office to connect with an agripreneur in your area.`
      ].join('\n'),
      metadata: {
        type: 'extension_service',
        title_en: 'Nakuru Agripreneurs Program',
        location: 'Nakuru County',
        service_type: 'community',
        tags: ['agripreneurs', 'extension', 'digital', 'training', 'nakuru']
      }
    });
  }

  return results;
}

/**
 * Prepare veterinary and agrovet services for embedding
 */
function prepareVetAgrovetServices(vetData) {
  const results = [];

  // Veterinary clinics
  if (vetData.veterinary_clinics) {
    for (const clinic of vetData.veterinary_clinics) {
      const phones = Array.isArray(clinic.phone) ? clinic.phone.join(', ') : clinic.phone;
      const textParts = [
        clinic.name,
        `Type: ${clinic.type}`,
        clinic.address ? `Address: ${clinic.address}` : '',
        clinic.location ? `Location: ${clinic.location}` : '',
        `Phone: ${phones}`,
        clinic.email ? `Email: ${clinic.email}` : '',
        clinic.website ? `Website: ${clinic.website}` : '',
        `\nServices:`,
        clinic.services.map(s => `- ${s}`).join('\n')
      ];

      results.push({
        id: `vet_${clinic.name.toLowerCase().replace(/[^a-z0-9]/g, '_').substring(0, 30)}`,
        text: textParts.filter(Boolean).join('\n').trim(),
        metadata: {
          type: 'veterinary_service',
          title_en: clinic.name,
          location: clinic.location || 'Nakuru',
          service_type: clinic.type,
          tags: ['veterinary', 'agrovet', 'animal_health', 'nakuru']
        }
      });
    }
  }

  // Livestock services information
  if (vetData.livestock_services) {
    const ls = vetData.livestock_services;

    if (ls.cattle) {
      results.push({
        id: 'vet_cattle_services',
        text: [
          `Cattle Veterinary Services in Nakuru County`,
          `\nCommon Services Available:`,
          ls.cattle.common_services.map(s => `- ${s}`).join('\n'),
          `\nKey Cattle Diseases in Nakuru:`,
          ls.cattle.key_diseases_in_nakuru.map(d => `- ${d}`).join('\n'),
          `\nContact your nearest veterinary clinic or agrovet for cattle health services.`
        ].join('\n'),
        metadata: {
          type: 'veterinary_service',
          title_en: 'Cattle Health Services Nakuru',
          location: 'Nakuru County',
          service_type: 'information',
          tags: ['cattle', 'dairy', 'veterinary', 'diseases', 'ai', 'vaccination']
        }
      });
    }

    if (ls.poultry) {
      results.push({
        id: 'vet_poultry_services',
        text: [
          `Poultry Veterinary Services in Nakuru County`,
          `\nCommon Services Available:`,
          ls.poultry.common_services.map(s => `- ${s}`).join('\n'),
          `\nContact your nearest agrovet for poultry vaccines and medications.`
        ].join('\n'),
        metadata: {
          type: 'veterinary_service',
          title_en: 'Poultry Health Services Nakuru',
          location: 'Nakuru County',
          service_type: 'information',
          tags: ['poultry', 'chicken', 'veterinary', 'vaccination', 'newcastle']
        }
      });
    }
  }

  // AI services
  if (vetData.ai_service_providers) {
    const ai = vetData.ai_service_providers;
    results.push({
      id: 'vet_ai_services',
      text: [
        `Artificial Insemination (AI) Services in Nakuru County`,
        ai.description,
        `\nProvider: ${ai.contact.name}`,
        `Website: ${ai.contact.website}`,
        `\nServices:`,
        ai.contact.services.map(s => `- ${s}`).join('\n'),
        `\nNote: ${ai.contact.note}`
      ].join('\n'),
      metadata: {
        type: 'veterinary_service',
        title_en: 'AI Services Nakuru',
        location: 'Nakuru County',
        service_type: 'breeding',
        tags: ['ai', 'artificial_insemination', 'cattle', 'breeding', 'kagrc']
      }
    });
  }

  // General agrovet information
  if (vetData.agrovet_services_general) {
    const gen = vetData.agrovet_services_general;
    results.push({
      id: 'agrovet_general_info',
      text: [
        `Agrovet Services in Nakuru County`,
        gen.description,
        `\nCommon Products and Services:`,
        gen.common_services.map(s => `- ${s}`).join('\n'),
        `\nTips for Farmers:`,
        gen.tips_for_farmers.map(t => `- ${t}`).join('\n')
      ].join('\n'),
      metadata: {
        type: 'veterinary_service',
        title_en: 'Agrovet Services Guide',
        location: 'Nakuru County',
        service_type: 'information',
        tags: ['agrovet', 'farm_inputs', 'seeds', 'fertilizer', 'pesticides']
      }
    });
  }

  return results;
}

/**
 * Prepare climate data for embedding
 * Creates ward-specific climate information
 */
function prepareClimateData(climateData) {
  const results = [];

  // Create entry for each ward
  for (const [wardKey, ward] of Object.entries(climateData.wards)) {
    const textParts = [
      `Climate Information for ${ward.name} Ward, Nakuru County`,
      `Elevation: ${ward.elevation_m}m above sea level`,
      `Annual Rainfall: ${ward.annual_rainfall_mm}mm`,
      `Climate Type: ${ward.climate_classification}`,
      `\nLong Rains Season (Main):`,
      `- Start: ${ward.long_rains.start_month}`,
      `- Peak: ${ward.long_rains.peak_month}`,
      `- End: ${ward.long_rains.end_month}`,
      `- Expected Rainfall: ${ward.long_rains.expected_rainfall_mm}mm`,
      `- Reliability: ${ward.long_rains.reliability}`,
      `\nShort Rains Season:`,
      `- Start: ${ward.short_rains.start_month}`,
      `- Peak: ${ward.short_rains.peak_month}`,
      `- End: ${ward.short_rains.end_month}`,
      `- Expected Rainfall: ${ward.short_rains.expected_rainfall_mm}mm`,
      `- Reliability: ${ward.short_rains.reliability}`,
      `\nFrost Risk: ${ward.frost_risk.risk_level}`,
      ward.frost_risk.risk_level !== 'low' ?
        `- Risk Months: ${ward.frost_risk.risk_months.join(', ')}` : '',
      ward.frost_risk.risk_level !== 'low' ?
        `- Affected Crops: ${ward.frost_risk.affected_crops.join(', ')}` : '',
      ward.frost_risk.mitigation ? `- Mitigation: ${ward.frost_risk.mitigation}` : '',
      `\nBest Crops for ${ward.name}: ${ward.best_crops.join(', ')}`,
      `\nSpecial Notes: ${ward.special_notes}`,
      `\nPlanting Recommendations:`,
      `- Long Rains: ${ward.planting_recommendations.long_rains_crops.join(', ')}`,
      `- Short Rains: ${ward.planting_recommendations.short_rains_crops.join(', ')}`,
      ward.planting_recommendations.year_round ?
        `- Year Round: ${ward.planting_recommendations.year_round.join(', ')}` : '',
      ward.planting_recommendations.irrigated_crops ?
        `- With Irrigation: ${ward.planting_recommendations.irrigated_crops.join(', ')}` : ''
    ];

    results.push({
      id: `climate_${wardKey}`,
      text: textParts.filter(Boolean).join('\n').trim(),
      metadata: {
        type: 'climate_data',
        title_en: `Climate Guide for ${ward.name}`,
        ward: wardKey,
        location: ward.name,
        elevation_m: ward.elevation_m,
        annual_rainfall_mm: ward.annual_rainfall_mm,
        frost_risk: ward.frost_risk.risk_level,
        season: 'all_year',
        tags: ['climate', 'weather', 'planting_calendar', wardKey]
      }
    });
  }

  // Create general seasonal calendar entry
  const seasonalText = Object.entries(climateData.general_seasonal_calendar)
    .map(([month, info]) =>
      `${month.charAt(0).toUpperCase() + month.slice(1)}: ${info.season}\n` +
      `Activities: ${info.activities.join(', ')}\n` +
      `Risks: ${info.risks.join(', ')}`
    ).join('\n\n');

  results.push({
    id: 'climate_seasonal_calendar',
    text: `Nakuru County Seasonal Calendar\n\n${seasonalText}`,
    metadata: {
      type: 'climate_data',
      title_en: 'Nakuru County Seasonal Calendar',
      location: 'nakuru_county',
      season: 'all_year',
      tags: ['calendar', 'seasons', 'activities', 'risks']
    }
  });

  return results;
}

/**
 * Main function to prepare all data
 */
async function prepareAllData() {
  console.log('Starting data preparation for ShamabSmart knowledge base...\n');

  const allData = [];

  // 1. Process ITK practices
  console.log('Processing Indigenous Technical Knowledge practices...');
  const itkDir = path.join(DATA_DIR, 'indigenous-knowledge');
  if (fs.existsSync(itkDir)) {
    const itkFiles = fs.readdirSync(itkDir).filter(f => f.endsWith('.json'));
    for (const file of itkFiles) {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(itkDir, file), 'utf-8'));
        const prepared = prepareITKPractice(data);
        allData.push(prepared);
        console.log(`  + ${data.title_english}`);
      } catch (error) {
        console.error(`  ! Error processing ${file}:`, error.message);
      }
    }
  }
  console.log(`  Total ITK practices: ${allData.filter(d => d.metadata.type === 'indigenous_knowledge').length}\n`);

  // 2. Process crop guides
  console.log('Processing crop guides...');
  const cropsDir = path.join(DATA_DIR, 'crops');
  if (fs.existsSync(cropsDir)) {
    const cropFiles = fs.readdirSync(cropsDir).filter(f => f.endsWith('.json'));
    for (const file of cropFiles) {
      try {
        const data = JSON.parse(fs.readFileSync(path.join(cropsDir, file), 'utf-8'));
        const prepared = prepareCropGuide(data);
        allData.push(prepared);
        console.log(`  + ${data.common_name}`);
      } catch (error) {
        console.error(`  ! Error processing ${file}:`, error.message);
      }
    }
  }
  console.log(`  Total crop guides: ${allData.filter(d => d.metadata.type === 'crop_guide').length}\n`);

  // 3. Process climate data
  console.log('Processing climate data...');
  const climateFile = path.join(DATA_DIR, 'climate/nakuru-climate.json');
  if (fs.existsSync(climateFile)) {
    try {
      const climateData = JSON.parse(fs.readFileSync(climateFile, 'utf-8'));
      const climateEntries = prepareClimateData(climateData);
      allData.push(...climateEntries);
      console.log(`  + ${climateEntries.length} climate entries created`);
    } catch (error) {
      console.error('  ! Error processing climate data:', error.message);
    }
  }
  console.log(`  Total climate entries: ${allData.filter(d => d.metadata.type === 'climate_data').length}\n`);

  // 4. Process extension services data
  console.log('Processing extension services data...');
  const extensionDir = path.join(DATA_DIR, 'extension-services');
  if (fs.existsSync(extensionDir)) {
    // Process extension offices
    const extensionFile = path.join(extensionDir, 'nakuru-extension-offices.json');
    if (fs.existsSync(extensionFile)) {
      try {
        const extensionData = JSON.parse(fs.readFileSync(extensionFile, 'utf-8'));
        const extensionEntries = prepareExtensionServices(extensionData);
        allData.push(...extensionEntries);
        console.log(`  + ${extensionEntries.length} extension service entries created`);
      } catch (error) {
        console.error('  ! Error processing extension offices data:', error.message);
      }
    }

    // Process veterinary and agrovet services
    const vetFile = path.join(extensionDir, 'nakuru-veterinary-agrovets.json');
    if (fs.existsSync(vetFile)) {
      try {
        const vetData = JSON.parse(fs.readFileSync(vetFile, 'utf-8'));
        const vetEntries = prepareVetAgrovetServices(vetData);
        allData.push(...vetEntries);
        console.log(`  + ${vetEntries.length} veterinary/agrovet entries created`);
      } catch (error) {
        console.error('  ! Error processing veterinary data:', error.message);
      }
    }
  }
  console.log(`  Total extension/vet entries: ${allData.filter(d => d.metadata.type === 'extension_service' || d.metadata.type === 'veterinary_service').length}\n`);

  // Save prepared data
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(allData, null, 2));

  console.log('='.repeat(50));
  console.log(`Total entries prepared: ${allData.length}`);
  console.log(`Output saved to: ${OUTPUT_FILE}`);
  console.log('='.repeat(50));

  // Print summary statistics
  console.log('\nSummary by type:');
  const typeCounts = {};
  allData.forEach(d => {
    typeCounts[d.metadata.type] = (typeCounts[d.metadata.type] || 0) + 1;
  });
  Object.entries(typeCounts).forEach(([type, count]) => {
    console.log(`  ${type}: ${count}`);
  });

  return allData;
}

// Run if called directly
if (require.main === module) {
  prepareAllData()
    .then(() => console.log('\nData preparation complete!'))
    .catch(error => {
      console.error('Data preparation failed:', error);
      process.exit(1);
    });
}

module.exports = { prepareAllData, prepareITKPractice, prepareCropGuide, prepareClimateData, prepareExtensionServices, prepareVetAgrovetServices };
