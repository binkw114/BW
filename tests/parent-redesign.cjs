const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const checks = [];
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  const check = (name, value) => { assert.ok(value, name); checks.push(name); };
  const navigate = async name => {
    if (page.viewportSize().width <= 760) await page.locator('.mobile-bottom-nav').getByRole('button', { name, exact: true }).click();
    else await page.locator('.sidebar').getByRole('button', { name: { Home: 'Overview', Track: 'Live tracking', Journey: 'Journey details', Messages: 'Messages' }[name], exact: true }).click();
  };
  const workspace = async role => {
    if (page.viewportSize().width <= 760) await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByLabel('Switch workspace').selectOption(role);
  };
  const layout = async label => {
    const overflow = await page.evaluate(() => [...document.querySelectorAll('.parent-portal button,.parent-portal a,.parent-portal select,.parent-portal h1,.parent-portal h2,.parent-portal p,.mobile-bottom-nav button')].filter(el => {
      const r = el.getBoundingClientRect();
      return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1 || el.scrollWidth > el.clientWidth + 2);
    }).map(el => el.outerHTML.slice(0, 180)));
    check(label + ' fits viewport: ' + JSON.stringify(overflow), !overflow.length);
    check(label + ' workspace has no overflow', await page.locator('.workspace').evaluate(el => el.scrollWidth <= el.clientWidth));
  };
  try {
    await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Enter parent workspace' }).click();
    await page.locator('.leaflet-tile-loaded').first().waitFor({ timeout: 30000 });
    check('Map imagery loads', await page.locator('.leaflet-tile-loaded').first().evaluate(el => el.naturalWidth > 0));
    check('Bus image loads', await page.locator('.vehicle-marker img').first().evaluate(el => el.complete && el.naturalWidth > 0));
    for (const width of [390, 320, 430, 768, 1440]) {
      await page.setViewportSize({ width, height: width > 760 ? 1000 : 844 });
      for (const tab of ['Home', 'Track', 'Journey', 'Messages']) {
        await navigate(tab);
        await layout(width + ' ' + tab);
        if (width === 390 || width === 1440) await page.screenshot({ path: `artifacts/ui/parent-new-${tab.toLowerCase()}-${width}.png` });
      }
    }
    await page.getByLabel('Message to attendant').fill('We are waiting at the stop.');
    await page.getByRole('button', { name: 'Send message', exact: true }).click();
    await page.getByText('Thank you for the update. See you at the pickup point!', { exact: true }).waitFor();
    check('Message and demo reply render', await page.getByText('We are waiting at the stop.', { exact: true }).isVisible());
    await navigate('Home');
    await page.getByLabel('Select child').selectOption('stu-002');
    check('Child selection updates', await page.getByLabel('Select child').inputValue() === 'stu-002');
    await page.getByRole('button', { name: 'Share pickup location' }).click();
    check('Location sheet opens', await page.getByRole('dialog', { name: 'Your pickup point' }).isVisible());
    await page.keyboard.press('Escape');
    check('Location sheet dismisses', await page.getByRole('dialog').count() === 0);
    await workspace('teacher');
    await page.getByRole('button', { name: 'Mark Aarav Sharma boarded', exact: true }).click();
    await workspace('parent');
    await page.getByLabel('Select child').selectOption('stu-001');
    check('Boarding state updates parent summary', await page.getByRole('heading', { name: 'Next stop, school' }).isVisible());
    await workspace('teacher');
    await page.getByRole('switch', { name: /Traffic delay/ }).check();
    await workspace('parent');
    check('Delay state updates parent summary', await page.getByRole('heading', { name: 'Running late' }).isVisible());
    await page.setViewportSize({ width: 320, height: 740 });
    await layout('Delay at 320');
    await page.screenshot({ path: 'artifacts/ui/parent-new-delay-320.png' });
    check('No runtime errors', errors.length === 0);
    fs.writeFileSync('artifacts/ui/parent-redesign-verification.json', JSON.stringify({ checks, errors }, null, 2));
    console.log(JSON.stringify({ passed: checks.length, errors }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
