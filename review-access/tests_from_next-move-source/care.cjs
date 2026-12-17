const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  const info = await p.evaluate(() => ({ n: GUIDES.filter(g => g.grp === 'care').length, grp: true }));
  console.log('care', info);
  await p.click('#t3-demo'); await p.click('#sr-new');
  for (const t of ['All day', 'Some', 'Home', 'Some pain or symptoms']) { await p.click(`.sr-o:text-is("${t}")`); await p.waitForTimeout(250); }
  for (const t of ["Meds not taken", "Haven't showered", "Teeth not brushed"]) await p.click(`.sr-t[data-t="${t}"]`);
  await p.click('#sr-finish'); await p.waitForTimeout(400);
  const items = await p.$$eval('.needs .nd-t', x => x.map(e => e.textContent));
  console.log('needs', items);
  await p.screenshot({ path: '/tmp/wq3/care_nd.png', fullPage: true });
  await p.click('.needs .nd >> nth=0'); await p.waitForTimeout(800);
  const h = await p.textContent('h1'); const iw = await p.$eval('figure img', i => i.naturalWidth).catch(() => 0);
  console.log('opened', h, iw);
  await p.screenshot({ path: '/tmp/wq3/care_g.png', fullPage: false });
  console.log('errs', errs);
  if (errs.length || info.n !== 13 || !info.grp || items[0] !== 'Meds Every Day, No Guessing' || items.length < 3 || !iw) process.exit(1); await b.close();
})();
