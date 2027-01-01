const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const out = path.resolve('artifacts/ui');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED', request.url(), request.failure()?.errorText));
  await page.goto('http://127.0.0.1:3000');
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(out, 'auth-desktop.png'), fullPage: true });
  await page.getByRole('button', { name: 'Enter parent workspace' }).click();
  await page.getByRole('heading', { name: 'Good morning, Rajesh' }).waitFor();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, 'parent-desktop.png'), fullPage: true });
  console.log(JSON.stringify({ errors, headings: await page.locator('h1,h2').allTextContents(), tiles: await page.locator('.leaflet-tile-loaded').count(), overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }, null, 2));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(out, 'parent-mobile.png'), fullPage: true });
  await browser.close();
})().catch(error => { console.error(error); process.exit(1); });
