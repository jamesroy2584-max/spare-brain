const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(800);
  await p.click('.tabs [data-view="guides"]'); await p.waitForTimeout(400);
  await p.click('button.chip.fix[data-gf="fix"]'); await p.waitForTimeout(400);
  await p.click('[data-guide="runtoilet"]'); await p.waitForTimeout(500);
  await p.screenshot({ path: '/tmp/wq3/st-guide.png' });
  const say = await p.locator('#g-say').count();
  await p.click('#g-steps'); await p.waitForTimeout(400);
  await p.screenshot({ path: '/tmp/wq3/st-1.png' });
  const n = await p.evaluate(() => document.querySelector('#st-count').textContent);
  await p.click('#st-next'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(300);
  const n2 = await p.evaluate(() => document.querySelector('#st-count').textContent);
  await p.click('#st-close'); await p.waitForTimeout(200);
  await p.click('#g-steps'); await p.waitForTimeout(300);
  const resumed = await p.locator('#st-over').count();
  await p.screenshot({ path: '/tmp/wq3/st-resume.png' });
  let k = 0; while (await p.evaluate(() => document.querySelector('#stepper').open) && k < 30) {
    if (await p.evaluate(() => document.querySelector('#st-count').textContent) === 'Done') await p.screenshot({ path: '/tmp/wq3/st-end.png' });
    await p.click('#st-next'); await p.waitForTimeout(120); k++; }
  await p.click('#g-steps'); await p.waitForTimeout(200);
  const fresh = await p.evaluate(() => document.querySelector('#st-count').textContent);
  console.log(JSON.stringify({ say, n, n2, resumed, k, fresh, errs }));
  await b.close();
})();
