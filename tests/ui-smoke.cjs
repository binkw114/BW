const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const baseURL = process.env.HOPON_URL || 'http://127.0.0.1:3000';
const out = path.resolve('artifacts/ui');
fs.mkdirSync(out, { recursive: true });

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
  const errors = [];
  const checks = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(30000);
  const check = (label, value) => { assert.ok(value, label); checks.push(label); };
  const screenshot = name => page.screenshot({ path: path.join(out, name + '.png') });
  const openMenu = async () => {
    if (page.viewportSize().width <= 760 && !(await page.locator('.sidebar').evaluate(el => el.classList.contains('is-open'))))
      await page.getByRole('button', { name: 'Open navigation', exact: true }).click();
  };
  const navigate = async name => {
    await openMenu();
    await page.locator('.sidebar').getByRole('button', { name: new RegExp('^' + name) }).click();
    await page.locator('.workspace').evaluate(el => el.scrollTop = 0);
  };
  const role = async value => {
    await openMenu();
    await page.getByLabel('Switch workspace').selectOption(value);
    await page.locator('.workspace').evaluate(el => el.scrollTop = 0);
  };
  const layout = async label => {
    const result = await page.locator('.workspace').evaluate(el => {
      const width = el.clientWidth;
      const bounds = el.getBoundingClientRect();
      const overflow = [...el.querySelectorAll('button,input,select,h1,h2,.child-identity,.child-journey,.child-status')].filter(node => {
        if (node.closest('.table-scroll')) return false;
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height || getComputedStyle(node).display === 'none') return false;
        return r.right > bounds.right + 2 || r.left < bounds.left - 2 || node.scrollWidth > node.clientWidth + 3;
      }).map(node => ({ tag: node.tagName, text: node.textContent?.slice(0, 60), className: node.className }));
      return { pageOverflow: el.scrollWidth > width + 2, overflow };
    });
    check(label + ' has no horizontal overflow: ' + JSON.stringify(result), !result.pageOverflow && !result.overflow.length);
  };
  try {
    await page.goto(baseURL, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.getByRole('heading', { name: 'Welcome aboard.' }).waitFor();
    await page.waitForLoadState('networkidle', { timeout: 45000 });
    await page.screenshot({ path: path.join(out, 'auth-desktop.png') });
    await page.getByRole('button', { name: 'Enter parent workspace' }).click();
    await page.getByRole('heading', { name: 'HopOn.' }).waitFor();
    await page.locator('.leaflet-tile-loaded').first().waitFor();
    check('Street map tiles load', await page.locator('.leaflet-tile-loaded').count() > 0);
    check('Bus bitmap renders', await page.locator('.vehicle-marker img').first().evaluate(img => img.complete && img.naturalWidth > 0));
    const start = await page.locator('.map-footer small').textContent();
    await page.waitForFunction(previous => document.querySelector('.map-footer small')?.textContent !== previous, start);
    check('Simulated vehicle telemetry updates', true);
    await page.getByRole('button', { name: 'Follow bus', exact: true }).click();
    check('Follow bus activates', await page.getByRole('button', { name: 'Follow bus', exact: true }).getAttribute('aria-pressed') === 'true');
    await page.getByRole('button', { name: 'Show full route' }).click();
    check('Full route cancels follow mode', await page.getByRole('button', { name: 'Follow bus', exact: true }).getAttribute('aria-pressed') === 'false');
    await page.getByRole('button', { name: 'Satellite', exact: true }).click();
    await page.locator('.leaflet-tile-loaded').first().waitFor();
    check('Satellite layer loads', await page.getByRole('button', { name: 'Street map', exact: true }).getAttribute('aria-pressed') === 'true');
    await page.getByRole('button', { name: 'Street map', exact: true }).click();
    await page.locator('.leaflet-tile-loaded').first().waitFor();
    for (const viewport of [{width:1440,height:1000}, {width:1280,height:800}, {width:768,height:1024}, {width:390,height:844}, {width:320,height:740}]) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(250);
      await layout('Parent ' + viewport.width);
      await screenshot('parent-' + viewport.width);
      if (viewport.width <= 390) {
        check('Child summary rows do not overlap at ' + viewport.width, await page.evaluate(() => {
          const identity = document.querySelector('.child-identity').getBoundingClientRect();
          const status = document.querySelector('.child-status').getBoundingClientRect();
          return status.top >= identity.bottom;
        }));
      }
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.getByLabel('Select child').selectOption('stu-002');
    check('Child selection updates journey', await page.locator('.child-identity select').inputValue() === 'stu-002');
    await navigate('Messages');
    await page.getByLabel('Message to attendant').fill('We are at the pickup point.');
    await page.getByRole('button', {name:'Send message'}).click();
    await page.getByText('Thank you for the update. See you at the pickup point!', {exact:true}).waitFor();
    check('Message and simulated reply appear', await page.getByText('We are at the pickup point.', {exact:true}).isVisible());
    await screenshot('messages-desktop');
    await navigate('Journey details');
    await page.getByRole('button', {name:'Share pickup location'}).click();
    check('Pickup dialog opens', await page.getByRole('dialog', {name:'Your pickup point'}).isVisible());
    await page.keyboard.press('Escape');
    check('Escape closes dialog', await page.getByRole('dialog').count() === 0);
    await navigate('Settings');
    await page.getByRole('switch', {name:/Reduce animation/}).check();
    await page.getByRole('button', {name:'Save preferences'}).click();
    check('Settings save and reduced motion activates', await page.evaluate(() => JSON.parse(localStorage.getItem('hopon_preferences')).motion && document.documentElement.dataset.reduceMotion === 'true'));
    await screenshot('settings-desktop');
    await role('teacher');
    await page.getByRole('button', {name:'Mark Aarav Sharma boarded',exact:true}).click();
    check('Boarding updates attendance', await page.locator('.student-attendance').filter({hasText:'Aarav Sharma'}).getByText('On board', {exact:true}).isVisible());
    await page.getByRole('button', {name:'Mark Diya Patel absent',exact:true}).click();
    check('Absence updates attendance', await page.locator('.student-attendance').filter({hasText:'Diya Patel'}).getByText('Absent', {exact:true}).isVisible());
    await page.getByPlaceholder('Search students or pickup stops...').fill('Kabir');
    check('Attendance search filters students', await page.locator('.student-attendance').count() === 1);
    await page.getByRole('button', {name:'Clear search'}).click();
    await page.getByRole('button', {name:'Start', exact:true}).click();
    await page.getByText(/remaining/).waitFor();
    check('Pickup wait timer starts', await page.getByRole('button', {name:'Cancel',exact:true}).isVisible());
    await page.getByRole('button', {name:'Cancel',exact:true}).click();
    await screenshot('attendant-desktop');
    await layout('Attendant desktop');
    await page.getByRole('switch', {name:/Traffic delay/}).check();
    check('Traffic condition changes', await page.locator('.trip-strip').getByText('Traffic delay', {exact:true}).isVisible());
    await page.getByRole('switch', {name:/Traffic delay/}).uncheck();
    await page.getByRole('button', {name:'Request assistance',exact:true}).click();
    await page.getByRole('button', {name:'Send assistance alert'}).click();
    check('Assistance alert appears', await page.getByRole('alert').isVisible());
    await role('admin');
    await page.getByRole('button', {name:'Dispatch rescue bus',exact:true}).click();
    check('Rescue dispatch confirms', (await page.locator('.inline-feedback').textContent()).includes('Rescue Bus 22 dispatched to Route 4'));
    await page.locator('.bus-row').filter({hasText:'Bus 12'}).click();
    check('Fleet selection updates details', await page.locator('.selected-bus-detail').getByText('Bus 12', {exact:true}).isVisible());
    await screenshot('admin-desktop');
    await layout('Admin desktop');
    await navigate('Staff directory');
    await page.getByPlaceholder('Search staff...').fill('Vikram');
    await page.getByRole('button', {name:'Assign',exact:true}).click();
    await page.getByLabel('Bus assignment').selectOption('bus-12');
    await page.getByRole('button', {name:'Confirm assignment'}).click();
    check('Staff assignment confirms', (await page.locator('.inline-feedback').textContent()).includes('Vikram Joshi assigned to Bus 12'));
    await page.getByRole('button', {name:'Clear search'}).click();
    await screenshot('staff-desktop');
    await navigate('Student roster');
    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', {name:'Export roster'}).click();
    const download = await downloadPromise;
    await download.saveAs(path.join(out, download.suggestedFilename()));
    check('Roster export contains students', fs.readFileSync(path.join(out, download.suggestedFilename()), 'utf8').includes('Aarav Sharma'));
    await role('simulator');
    await page.getByRole('button', {name:'Pause journey'}).click();
    check('Playback pauses', await page.getByRole('button', {name:'Resume journey'}).isVisible());
    await page.getByRole('button', {name:'5x',exact:true}).click();
    check('Playback speed changes', await page.getByRole('button', {name:'5x',exact:true}).getAttribute('aria-pressed') === 'true');
    await screenshot('simulator-desktop');
    await layout('Simulator desktop');
    await page.getByRole('button', {name:'Reset demo data',exact:true}).click();
    await page.getByRole('dialog').getByRole('button', {name:'Reset demo data',exact:true}).click();
    check('Reset resumes playback at normal speed', await page.getByRole('button', {name:'Pause journey'}).isVisible() && await page.getByRole('button', {name:'1x',exact:true}).getAttribute('aria-pressed') === 'true');
    for (const workspace of ['parent','teacher','admin','simulator']) {
      await page.setViewportSize({width:390,height:844});
      await role(workspace);
      await layout(workspace + ' mobile');
      await screenshot(workspace + '-mobile');
      await page.locator('.workspace').evaluate(el => el.scrollTop = el.scrollHeight);
      await screenshot(workspace + '-mobile-lower');
    }
    await role('parent');
    await navigate('Messages');
    await layout('Messages mobile');
    await navigate('Settings');
    await layout('Settings mobile');
    await page.context().setOffline(true);
    await page.getByText('You are offline. Map imagery may be unavailable.', {exact:true}).waitFor();
    check('Offline notice appears without disrupting layout', await page.locator('.network-toast').isVisible());
    await page.context().setOffline(false);
    await page.getByText('Internet connection restored.', {exact:true}).waitFor();
    await openMenu();
    await page.getByRole('button', {name:'Sign out',exact:true}).click();
    await page.getByRole('heading', {name:'Welcome aboard.'}).waitFor();
    check('Sign out returns to workspace entry', await page.getByRole('button', {name:'Enter parent workspace'}).isVisible());
    await screenshot('auth-mobile');
    check('No uncaught application errors', errors.length === 0);
    fs.writeFileSync(path.join(out, 'verification.json'), JSON.stringify({checks, errors}, null, 2));
    console.log(JSON.stringify({passed:checks.length, errors, artifacts:out}, null, 2));
  } catch (error) {
    await screenshot('failure');
    console.error(JSON.stringify({completed:checks, errors}, null, 2));
    throw error;
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
