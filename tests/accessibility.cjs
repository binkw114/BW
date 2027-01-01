const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');

(async () => {
  const browser = await chromium.launch({headless:true});
  try {
    const page = await browser.newPage({viewport:{width:1440,height:1100}});
    await page.goto('http://127.0.0.1:3000', {waitUntil:'domcontentloaded'});
    await page.getByRole('button',{name:'Enter parent workspace'}).click();
    await page.getByRole('heading',{name:'HopOn.'}).waitFor();
    const contrast = await page.evaluate(() => {
      const parse = value => (value.match(/[\d.]+/g) || []).map(Number);
      const lum = rgb => rgb.slice(0,3).map(v => {v /= 255;return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4;}).reduce((sum,v,i) => sum + v * [.2126,.7152,.0722][i],0);
      const background = node => {
        const chain = [];
        for (let el = node; el; el = el.parentElement) chain.push(el);
        return chain.reverse().reduce((bg,el) => {
          const color = parse(getComputedStyle(el).backgroundColor);
          const alpha = color.length > 3 ? color[3] : 1;
          return color.length ? color.slice(0,3).map((v,i) => v * alpha + bg[i] * (1-alpha)) : bg;
        }, [255,255,255]);
      };
      return [...document.querySelectorAll('body *')].filter(el => {
        const rect = el.getBoundingClientRect();
        return !el.closest('.leaflet-pane,svg,script,style') && rect.width && rect.height && rect.top < innerHeight && rect.bottom > 0 && [...el.childNodes].some(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
      }).map(el => {
        const style = getComputedStyle(el);
        const foreground = parse(style.color);
        const bg = background(el);
        const a = lum(foreground), b = lum(bg);
        const ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        const minimum = parseFloat(style.fontSize) >= 24 || (parseFloat(style.fontSize) >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
        return {className:el.className, text:el.textContent.trim().slice(0,70), color:style.color, background:bg, ratio:+ratio.toFixed(2), minimum};
      }).filter(item => item.ratio < item.minimum);
    });
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.locator('.sidebar').getAttribute('inert'), '');
    await page.getByRole('button',{name:'Open navigation'}).click();
    assert.ok(await page.locator('.sidebar').evaluate(el=>el.contains(document.activeElement)));
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')), 'Sign out');
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('.sidebar').getAttribute('inert'), '');
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute('aria-label')), 'Open navigation');
    await page.getByRole('button',{name:'Open navigation'}).click();
    await page.getByLabel('Switch workspace').selectOption('admin');
    await page.getByRole('button',{name:'Open navigation'}).click();
    await page.locator('.sidebar').getByRole('button',{name:'Staff directory'}).click();
    await page.screenshot({path:'artifacts/ui/staff-mobile.png'});
    await page.getByRole('button',{name:'Open navigation'}).click();
    await page.locator('.sidebar').getByRole('button',{name:'Student roster'}).click();
    await page.screenshot({path:'artifacts/ui/roster-mobile.png'});
    for (const width of [390,320]) {
      await page.setViewportSize({width,height:844});
      assert.ok(await page.locator('.student-table').evaluate(el=>el.scrollWidth <= el.clientWidth));
      assert.ok(await page.locator('.student-table tr').last().getByText('Awaiting pickup',{exact:true}).isVisible());
    }
    assert.equal(contrast.length,0,'Visible parent UI text must meet contrast thresholds: ' + JSON.stringify(contrast));
    console.log(JSON.stringify({keyboardChecks:5, responsiveDirectoryChecks:4, contrastIssues:contrast}, null, 2));
    fs.writeFileSync('artifacts/ui/accessibility.json',JSON.stringify({keyboardChecks:5,contrastIssues:contrast},null,2));
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
