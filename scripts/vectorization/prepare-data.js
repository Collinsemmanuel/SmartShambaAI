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

module.exports = { prepareAllData, prepareITKPractice, prepareCropGuide, prepareClimateData };
