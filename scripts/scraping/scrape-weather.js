/**
 * ShamabSmart - Weather Data Collector
 *
 * Collects weather data and forecasts for Nakuru County
 * using OpenWeatherMap API and other sources.
 *
 * Usage:
 *   node scripts/scraping/scrape-weather.js
 */

require('dotenv').config();
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../../data/scraped');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Nakuru County ward coordinates
const NAKURU_WARDS = {
  nakuru_town: { lat: -0.3031, lon: 36.0800, name: 'Nakuru Town' },
  naivasha: { lat: -0.7172, lon: 36.4320, name: 'Naivasha' },
  gilgil: { lat: -0.4945, lon: 36.3219, name: 'Gilgil' },
  molo: { lat: -0.2500, lon: 35.7333, name: 'Molo' },
  rongai: { lat: -0.3167, lon: 35.8667, name: 'Rongai' },
  subukia: { lat: -0.0500, lon: 36.1500, name: 'Subukia' }
};

/**
 * Fetch weather data from OpenWeatherMap API
 */
async function fetchWeatherData(lat, lon, apiKey) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return await response.json();
}

/**
 * Fetch 5-day forecast from OpenWeatherMap API
 */
async function fetchForecast(lat, lon, apiKey) {
  const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }
  return await response.json();
}

/**
 * Generate farming advice based on weather conditions
 */
function generateFarmingAdvice(weather) {
  const advice = [];
  const temp = weather.main?.temp || 20;
  const humidity = weather.main?.humidity || 50;
  const description = weather.weather?.[0]?.description || '';
  const windSpeed = weather.wind?.speed || 0;

  // Temperature-based advice
  if (temp > 30) {
    advice.push({
      type: 'heat',
      message: 'High temperatures expected. Water crops in early morning or late evening.',
      priority: 'high'
    });
  } else if (temp < 10) {
    advice.push({
      type: 'cold',
      message: 'Cold conditions. Protect tender seedlings with covers. Risk of frost.',
      priority: 'high'
    });
  }

  // Rain-based advice
  if (description.includes('rain')) {
    advice.push({
      type: 'rain',
      message: 'Rain expected. Good conditions for planting. Avoid spraying pesticides.',
      priority: 'medium'
    });
  }

  // Wind-based advice
  if (windSpeed > 8) {
    advice.push({
      type: 'wind',
      message: 'Strong winds expected. Stake tall plants and secure greenhouse covers.',
      priority: 'medium'
    });
  }

  // Humidity-based advice
  if (humidity > 85) {
    advice.push({
      type: 'humidity',
      message: 'High humidity. Monitor crops for fungal diseases.',
      priority: 'medium'
    });
  }

  return advice;
}

/**
 * Main function to collect weather data
 */
async function collectWeatherData() {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  console.log('=' .repeat(50));
  console.log('ShamabSmart - Weather Data Collector');
  console.log('=' .repeat(50));
  console.log('');

  const results = {
    collected_at: new Date().toISOString(),
    wards: {}
  };

  if (!apiKey) {
    console.log('Note: OPENWEATHER_API_KEY not set. Using sample data.\n');

    // Provide sample data structure when API key not available
    for (const [wardId, ward] of Object.entries(NAKURU_WARDS)) {
      results.wards[wardId] = {
        name: ward.name,
        coordinates: { lat: ward.lat, lon: ward.lon },
        note: 'API key not configured - sample data',
        sample_weather: {
          temp: 22,
          humidity: 65,
          description: 'partly cloudy',
          wind_speed: 3.5
        },
        farming_advice: [
          { type: 'general', message: 'Good conditions for farming activities.', priority: 'low' }
        ]
      };
      console.log(`✓ ${ward.name}: Sample data generated`);
    }
  } else {
    console.log('Fetching live weather data...\n');

    for (const [wardId, ward] of Object.entries(NAKURU_WARDS)) {
      try {
        console.log(`Fetching: ${ward.name}...`);

        // Get current weather
        const weather = await fetchWeatherData(ward.lat, ward.lon, apiKey);

        // Get forecast
        let forecast = null;
        try {
          forecast = await fetchForecast(ward.lat, ward.lon, apiKey);
        } catch (e) {
          console.log(`  - Forecast not available`);
        }

        // Generate farming advice
        const advice = generateFarmingAdvice(weather);

        results.wards[wardId] = {
          name: ward.name,
          coordinates: { lat: ward.lat, lon: ward.lon },
          current: {
            temperature: weather.main?.temp,
            feels_like: weather.main?.feels_like,
            humidity: weather.main?.humidity,
            pressure: weather.main?.pressure,
            description: weather.weather?.[0]?.description,
            wind_speed: weather.wind?.speed,
            clouds: weather.clouds?.all
          },
          forecast: forecast?.list?.slice(0, 8).map(f => ({
            datetime: f.dt_txt,
            temp: f.main?.temp,
            description: f.weather?.[0]?.description,
            rain_probability: f.pop
          })) || [],
          farming_advice: advice
        };

        console.log(`  ✓ ${ward.name}: ${weather.main?.temp}°C, ${weather.weather?.[0]?.description}`);

        // Rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        console.log(`  ✗ ${ward.name}: ${error.message}`);
        results.wards[wardId] = {
          name: ward.name,
          error: error.message
        };
      }
    }
  }

  // Save results
  const outputFile = path.join(OUTPUT_DIR, 'weather-data.json');
  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));

  console.log('\n' + '=' .repeat(50));
  console.log('Weather data collection complete!');
  console.log('=' .repeat(50));
  console.log(`\n✓ Saved to: ${outputFile}`);

  return results;
}

// Run if called directly
if (require.main === module) {
  collectWeatherData()
    .then(() => process.exit(0))
    .catch(error => {
      console.error('Collection failed:', error);
      process.exit(1);
    });
}

module.exports = { collectWeatherData, fetchWeatherData, fetchForecast };
