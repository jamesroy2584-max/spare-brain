const { chromium } = require('/home/user/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })).newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
  await p.click('#t3-demo'); await p.waitForTimeout(300);
  const id = await p.evaluate(() => { const k = Object.keys(localStorage).find(k => (localStorage.getItem(k) || '').includes('"tasks"')); const S = JSON.parse(localStorage.getItem(k)); const t = S.tasks[0]; t.rep = 1; t.due = new Date().toLocaleDateString('en-CA'); t.title = 'Daily pills'; t.imp = 3; t.eff = 1; t.where = 'any'; t.mins = 5; localStorage.setItem(k, JSON.stringify(S)); return t.id; });
  await p.reload(); await p.waitForTimeout(500);
  const pre = await p.textContent('.top3'); 
  await p.click(`.t3 [data-act="done"][data-id="${id}"]`); await p.waitForTimeout(400);
  const t3 = (await p.textContent('.top3')).replace(/\s+/g, ' ');
  console.log('pre had', pre.includes('Daily pills'), '| t3:', t3.slice(0, 220));
  // check-in -> brief
  await p.click('#sr-new'); for (let i = 0; i < 4; i++) { await p.click('#sr-skip'); await p.waitForTimeout(80); }
  await p.click('#sr-finish').catch(() => {}); await p.waitForTimeout(500);
  const brief = await p.textContent('main');
  console.log('brief has pills', brief.includes('Daily pills'));
  await p.screenshot({ path: '/tmp/wq3/rep2.png', fullPage: true });
  console.log('errs', errs);
  if (errs.length || !pre.includes('Daily pills') || t3.includes('Daily pills') || !/1 repeating task done for now/.test(t3) || brief.includes('Daily pills')) process.exit(1); await b.close();
})();
