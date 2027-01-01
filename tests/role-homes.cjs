const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const home = () => page.getByRole('navigation', { name: 'Main navigation' }).getByRole('button', { name: 'Home', exact: true }).click();
  fs.mkdirSync('artifacts/ui', { recursive: true });
  try {
    await page.goto(process.env.APP_URL || 'http://127.0.0.1:5175', { waitUntil: 'networkidle' });
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const role of ['parent', 'teacher', 'admin']) {
        await page.getByLabel('Switch workspace').selectOption(role);
        await page.locator('.home-heading h1').waitFor();
        assert.equal(await page.locator('.clay-app-viewport').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 255, 255)');
        const overflow = await page.locator('.home-page').evaluate(root => [...root.querySelectorAll('button, h1, h2, p, select')].filter(el => !el.closest('.leaflet-pane')).filter(el => {
          const rect = el.getBoundingClientRect();
          return rect.width && (rect.left < -1 || rect.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 3);
        }).map(el => el.outerHTML.slice(0, 180)));
        assert.deepEqual(overflow, [], `${role} at ${width}`);
        const overlap = await page.locator('.clay-header').evaluate(root => {
          const boxes = [...root.querySelectorAll('button,select')].map(el => el.getBoundingClientRect()).filter(r => r.width && r.height);
          return boxes.some((a,i) => boxes.slice(i+1).some(b => Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1));
        });
        assert.equal(overlap, false, `Header controls overlap at ${width}`);
        await page.screenshot({ path: `artifacts/ui/white-home-${role}-${width}.png`, fullPage: true });
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByLabel('Switch workspace').selectOption('parent');
    await page.getByRole('button', { name: 'Manage absence', exact: true }).click();
    await page.getByRole('dialog', { name: 'Manage absence' }).waitFor();
    const confirm = page.getByRole('button', { name: 'Confirm absence', exact: true });
    if (await confirm.isEnabled()) { await confirm.click(); assert.match(await page.locator('.home-metrics').innerText(), /Absent/); }
    else await page.getByRole('button', { name: 'Close dialog' }).click();
    await page.getByRole('button', { name: 'Message attendant', exact: true }).click();
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');
    await home();
    await page.getByRole('button', { name: 'Track my bus', exact: true }).click();
    await page.locator('.leaflet-container').waitFor();
    await page.getByLabel('Switch workspace').selectOption('teacher');
    await page.getByRole('button', { name: 'Request assistance', exact: true }).click();
    await page.getByRole('dialog', { name: 'Request Transport Assistance?' }).waitFor();
    await page.keyboard.press('Escape');
    await home();
    await page.getByRole('button', { name: 'Take attendance', exact: true }).click();
    await page.getByRole('heading', { name: /Student Roster/ }).waitFor();
    await home();
    await page.getByRole('button', { name: 'Route & stops', exact: true }).click();
    await page.getByRole('heading', { name: 'Route stops', exact: true }).waitFor();
    await page.getByLabel('Switch workspace').selectOption('admin');
    await page.getByRole('button', { name: 'Manage staff', exact: true }).click();
    await page.getByPlaceholder('Search staff').fill('no-such-person');
    await page.getByText('No staff match your search.').waitFor();
    await home();
    await page.getByRole('button', { name: 'Student roster', exact: true }).click();
    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export CSV' }).click();
    assert.match((await download).suggestedFilename(), /roster\.csv$/);
    await home();
    await page.getByRole('button', { name: 'Route exceptions', exact: true }).click();
    await page.getByRole('heading', { name: 'Route exceptions', exact: true }).waitFor();
    assert.deepEqual(errors, []);
    console.log('PASS: 12 responsive role homes, white backgrounds, absence, messages, maps, attendance, assistance, staff search, roster export, exceptions; no runtime errors.');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
