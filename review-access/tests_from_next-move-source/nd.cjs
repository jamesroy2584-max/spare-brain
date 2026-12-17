const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  await p.click('#t3-demo'); await p.click('#sr-new');
  for (const t of ['All day', 'Some', 'Home', 'Some pain or symptoms']) { await p.click(`.sr-o:text-is("${t}")`); await p.waitForTimeout(250); }
  await p.click('.sr-o[data-o="hungry"]');
  await p.click(`.sr-t[data-t="Kitchen's a mess"]`); await p.click(`.sr-t[data-t="In pain"]`);
  await p.screenshot({ path: '/tmp/wq3/nd1.png', fullPage: true });
  await p.click('#sr-finish'); await p.waitForTimeout(400);
  const items = await p.$$eval('.needs .nd-t', x => x.map(e => e.textContent));
  console.log('needs', items, await p.textContent('.read-call'));
  console.log('note', await p.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => localStorage.getItem(k).includes('sitrep')))).sitrep.note));
  await p.screenshot({ path: '/tmp/wq3/nd2.png' });
  await p.click('.needs .nd >> nth=1'); await p.waitForTimeout(300); console.log('opened', await p.textContent('h1'));
  // single issue: plain path unchanged
  await p.click('#b-resit').catch(async()=>{await p.goto('http://localhost:8777/');await p.waitForTimeout(500);await p.click('#b-resit');}); await p.waitForTimeout(300);
  for (let i = 0; i < 4; i++) { await p.click('#sr-skip'); await p.waitForTimeout(60); }
  await p.fill('#sr-note', 'bear'); await p.keyboard.press('Enter'); await p.waitForTimeout(400);
  console.log('single', await p.$$eval('.needs', x => x.length), await p.textContent('.read-call'));
  console.log('errs', errs); if (errs.length || items.length < 3) process.exit(1); await b.close();
})();
