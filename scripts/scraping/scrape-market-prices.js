/**
 * ShamabSmart - Market Prices Scraper
 *
 * Scrapes agricultural commodity prices from Kenyan market sources.
 * Primary source: Kenya Agricultural Commodity Exchange (KACE) and other market data
 *
 * Usage:
 *   node scripts/scraping/scrape-market-prices.js
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../../data/scraped');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

// Priority crops for Nakuru farmers
const PRIORITY_CROPS = [
  'maize', 'beans', 'tomatoes', 'potatoes', 'onions',
  'kale', 'cabbage', 'carrots', 'wheat', 'milk'
];

/**
 * Scrape market prices from available sources
 */
async function scrapeMarketPrices() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
  });
  const page = await context.newPage();

  const results = {
    scraped_at: new Date().toISOString(),
    source: 'Multiple Kenyan Agricultural Markets',
    location: 'Nakuru County Region',
    prices: []
  };

  console.log('Scraping market prices...\n');

  // Try multiple sources
  const sources = [
    {
      name: 'NAFIS Market Prices',
      url: 'https://www.nafis.go.ke/market-information/',
      scraper: async (page) => {
        await page.goto('https://www.nafis.go.ke/market-information/', { waitUntil: 'networkidle', timeout: 30000 });
        return await page.evaluate(() => {
          const tables = document.querySelectorAll('table');
          const prices = [];
          tables.forEach(table => {
            const rows = table.querySelectorAll('tr');
            rows.forEach(row => {
              const cells = row.querySelectorAll('td');
              if (cells.length >= 2) {
                prices.push({
                  commodity: cells[0]?.textContent?.trim() || '',
                  price: cells[1]?.textContent?.trim() || '',
                  unit: cells[2]?.textContent?.trim() || 'KES/kg'
                });
              }
            });
          });
          return prices.filter(p => p.commodity && p.price);
        });
      }
    },
    {
      name: 'AMIS Kenya',
      url: 'http://amis.co.ke/',
      scraper: async (page) => {
        try {
          await page.goto('http://amis.co.ke/', { waitUntil: 'domcontentloaded', timeout: 30000 });
          return await page.evaluate(() => {
            const priceElements = document.querySelectorAll('.price-item, .commodity-price, tr');
            return Array.from(priceElements).slice(0, 20).map(el => ({
              commodity: el.querySelector('.commodity, td:first-child')?.textContent?.trim() || el.textContent?.split(':')[0]?.trim() || '',
              price: el.querySelector('.price, td:last-child')?.textContent?.trim() || el.textContent?.split(':')[1]?.trim() || ''
            })).filter(p => p.commodity && p.price);
          });
        } catch {
          return [];
        }
      }
    }
  ];

  for (const source of sources) {
    console.log(`Trying: ${source.name}...`);
    try {
      const prices = await source.scraper(page);
      if (prices.length > 0) {
        results.prices.push({
          source: source.name,
          url: source.url,
          data: prices
        });
        console.log(`  ✓ Found ${prices.length} prices`);
      } else {
        console.log(`  - No prices found`);
      }
    } catch (error) {
      console.log(`  ✗ Error: ${error.message}`);
    }
    await page.waitForTimeout(2000);
  }

  await browser.close();

  // If no online prices, provide estimated prices for documentation
  if (results.prices.length === 0) {
    console.log('\nOnline sources unavailable. Adding estimated reference prices...');
    results.prices.push({
      source: 'Estimated Reference Prices (Nakuru County)',
      note: 'These are estimated prices - verify with local markets',
      data: [
        { commodity: 'Maize (dry)', price: '45-55', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Beans (rose coco)', price: '120-150', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Tomatoes', price: '60-100', unit: 'KES/kg', market: 'Varies by season' },
        { commodity: 'Potatoes', price: '35-50', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Onions', price: '80-120', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Kale (sukuma wiki)', price: '30-50', unit: 'KES/bundle', market: 'Local markets' },
        { commodity: 'Cabbage', price: '40-80', unit: 'KES/head', market: 'Nakuru Town' },
        { commodity: 'Carrots', price: '60-80', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Wheat', price: '40-50', unit: 'KES/kg', market: 'Nakuru Town' },
        { commodity: 'Milk', price: '50-60', unit: 'KES/liter', market: 'Farm gate' }
      ]
    });
  }

  // Save results
  const outputFile = path.join(OUTPUT_DIR, 'market-prices.json');
  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`\n✓ Saved to: ${outputFile}`);

  return results;
}

/**
 * Main function
 */
async function main() {
  console.log('=' .repeat(50));
  console.log('ShamabSmart - Market Prices Scraper');
  console.log('=' .repeat(50));
  console.log('');

  try {
    const results = await scrapeMarketPrices();

    console.log('\n' + '=' .repeat(50));
    console.log('Scraping complete!');
    console.log('=' .repeat(50));
    console.log('\nNote: Market prices vary by location and season.');
    console.log('Always verify with local markets for accurate pricing.');

  } catch (error) {
    console.error('\nScraping failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { scrapeMarketPrices };
