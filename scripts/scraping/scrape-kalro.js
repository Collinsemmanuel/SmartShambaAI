/**
 * ShamabSmart - KALRO Data Scraper
 *
 * Uses Playwright to scrape agricultural knowledge from KALRO
 * (Kenya Agricultural and Livestock Research Organization) website.
 *
 * Usage:
 *   node scripts/scraping/scrape-kalro.js
 *
 * Requirements:
 *   npm install playwright
 */

const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, '../../data/scraped');

// Ensure output directory exists
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

/**
 * Scrape KALRO crop information pages
 */
async function scrapeKalroCropGuides() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = [];

  // KALRO main crops pages
  const cropUrls = [
    { crop: 'maize', url: 'https://www.kalro.org/csapp/technologies/crops/maize/' },
    { crop: 'beans', url: 'https://www.kalro.org/csapp/technologies/crops/beans/' },
    { crop: 'potato', url: 'https://www.kalro.org/csapp/technologies/crops/potato/' },
    { crop: 'vegetables', url: 'https://www.kalro.org/csapp/technologies/crops/vegetables/' }
  ];

  console.log('Starting KALRO scrape...\n');

  for (const { crop, url } of cropUrls) {
    console.log(`Scraping: ${crop}...`);

    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

      // Extract content
      const content = await page.evaluate(() => {
        const title = document.querySelector('h1, .entry-title')?.textContent?.trim() || '';
        const paragraphs = Array.from(document.querySelectorAll('article p, .entry-content p'))
          .map(p => p.textContent?.trim())
          .filter(Boolean);

        const lists = Array.from(document.querySelectorAll('article ul li, .entry-content ul li'))
          .map(li => li.textContent?.trim())
          .filter(Boolean);

        const links = Array.from(document.querySelectorAll('article a, .entry-content a'))
          .map(a => ({
            text: a.textContent?.trim(),
            href: a.href
          }))
          .filter(l => l.text && l.href);

        return { title, paragraphs, lists, links };
      });

      results.push({
        crop,
        url,
        scraped_at: new Date().toISOString(),
        ...content
      });

      console.log(`  ✓ ${crop}: ${content.paragraphs.length} paragraphs, ${content.lists.length} list items`);

      // Be respectful - wait between requests
      await page.waitForTimeout(2000);

    } catch (error) {
      console.error(`  ✗ Error scraping ${crop}:`, error.message);
      results.push({
        crop,
        url,
        scraped_at: new Date().toISOString(),
        error: error.message
      });
    }
  }

  await browser.close();

  // Save results
  const outputFile = path.join(OUTPUT_DIR, 'kalro-crop-guides.json');
  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`\n✓ Saved to: ${outputFile}`);

  return results;
}

/**
 * Scrape KALRO publications and research
 */
async function scrapeKalroPublications() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('\nScraping KALRO publications...');

  try {
    await page.goto('https://www.kalro.org/publications/', {
      waitUntil: 'networkidle',
      timeout: 30000
    });

    const publications = await page.evaluate(() => {
      const items = Array.from(document.querySelectorAll('.publication-item, article, .entry'));
      return items.slice(0, 20).map(item => ({
        title: item.querySelector('h2, h3, .title')?.textContent?.trim() || '',
        description: item.querySelector('p, .excerpt, .description')?.textContent?.trim() || '',
        link: item.querySelector('a')?.href || '',
        date: item.querySelector('.date, time')?.textContent?.trim() || ''
      })).filter(p => p.title);
    });

    await browser.close();

    const outputFile = path.join(OUTPUT_DIR, 'kalro-publications.json');
    fs.writeFileSync(outputFile, JSON.stringify({
      scraped_at: new Date().toISOString(),
      source: 'KALRO Publications',
      count: publications.length,
      publications
    }, null, 2));

    console.log(`✓ Found ${publications.length} publications`);
    console.log(`✓ Saved to: ${outputFile}`);

    return publications;

  } catch (error) {
    console.error('Error scraping publications:', error.message);
    await browser.close();
    return [];
  }
}

/**
 * Scrape pest management information
 */
async function scrapePestManagement() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  console.log('\nScraping pest management resources...');

  const pestUrls = [
    'https://www.kalro.org/csapp/technologies/pest-management/',
    'https://www.kalro.org/csapp/technologies/integrated-pest-management/'
  ];

  const results = [];

  for (const url of pestUrls) {
    try {
      await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

      const content = await page.evaluate(() => {
        const sections = Array.from(document.querySelectorAll('article, .entry-content, main'));
        return sections.map(section => ({
          title: section.querySelector('h1, h2')?.textContent?.trim() || '',
          content: section.textContent?.trim().substring(0, 2000) || ''
        })).filter(s => s.title);
      });

      results.push({
        url,
        scraped_at: new Date().toISOString(),
        sections: content
      });

      console.log(`✓ Scraped: ${url}`);
      await page.waitForTimeout(2000);

    } catch (error) {
      console.error(`✗ Error: ${error.message}`);
    }
  }

  await browser.close();

  const outputFile = path.join(OUTPUT_DIR, 'kalro-pest-management.json');
  fs.writeFileSync(outputFile, JSON.stringify(results, null, 2));
  console.log(`✓ Saved to: ${outputFile}`);

  return results;
}

/**
 * Main function
 */
async function main() {
  console.log('=' .repeat(50));
  console.log('ShamabSmart - KALRO Data Scraper');
  console.log('=' .repeat(50));
  console.log('');

  try {
    // Run all scrapers
    await scrapeKalroCropGuides();
    await scrapeKalroPublications();
    await scrapePestManagement();

    console.log('\n' + '=' .repeat(50));
    console.log('Scraping complete!');
    console.log('=' .repeat(50));
    console.log(`\nOutput directory: ${OUTPUT_DIR}`);
    console.log('\nNext steps:');
    console.log('1. Review scraped data in data/scraped/');
    console.log('2. Process and clean data for vectorization');
    console.log('3. Run prepare-data.js to include in knowledge base');

  } catch (error) {
    console.error('\nScraping failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  scrapeKalroCropGuides,
  scrapeKalroPublications,
  scrapePestManagement
};
