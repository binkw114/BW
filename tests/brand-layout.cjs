const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const routes = {
    parent: ['Overview', 'Live tracking', 'Journey details', 'Messages', 'Settings'],
    teacher: ['Trip overview', 'Student attendance', 'Live tracking', 'Settings'],
    admin: ['Fleet overview', 'Live fleet map', 'Staff directory', 'Student roster', 'Settings'],
    simulator: ['Simulation studio', 'Settings'],
  };
  let checked = 0;
  const menu = async () => {
    if (page.viewportSize().width <= 760) await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  };
  try {
    await page.goto('http://127.0.0.1:3000', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Enter parent workspace' }).click();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width <= 390 ? 844 : 1000 });
      for (const [role, pages] of Object.entries(routes)) {
        await menu();
        await page.getByLabel('Switch workspace').selectOption(role);
        for (const name of pages) {
          await menu();
          await page.locator('.sidebar').getByRole('button', { name: new RegExp('^' + name) }).click();
          await page.locator('.workspace').evaluate(el => el.scrollTop = 0);
          const overflow = await page.locator('.workspace').evaluate(root => {
            const bounds = root.getBoundingClientRect();
            return [...root.querySelectorAll('button,select,h1,h2,p')].filter(el => {
              if (el.closest('.table-scroll')) return false;
              const r = el.getBoundingClientRect();
              return r.width && r.height && (r.left < bounds.left - 2 || r.right > bounds.right + 2 || el.scrollWidth > el.clientWidth + 3);
            }).map(el => el.outerHTML.slice(0, 160));
          });
          assert.deepEqual(overflow, [], `${role} ${name} at ${width}`);
          if (width === 390 || width === 1440) await page.screenshot({ path: `artifacts/ui/lagoon-${role}-${name.toLowerCase().replaceAll(' ', '-')}-${width}.png` });
          checked++;
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ responsiveScreens: checked, errors }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
