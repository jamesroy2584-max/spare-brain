const { chromium } = require('/home/user/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
const ids = "awk smalltalk names exit cringe stim hardfam hardboss hardperson hol1 holtable holgift holoverload holhost holafter holchange hydrate water2".split(" ");
await p.goto('http://localhost:8777/'); await p.waitForTimeout(800);
const bad = [];
for (const id of ids) { await p.goto('http://localhost:8777/#g=' + id); await p.waitForTimeout(350);
  const r = await p.evaluate(() => { const im = document.querySelector('main img, .g-plate img, img'); return { h1: document.querySelector('h1')?.textContent, img: im ? im.naturalWidth : -1, txt: document.body.innerText.length }; });
  if (!r.h1 || r.img < 100) bad.push([id, r]);
  if (['awk','hol1','hydrate'].includes(id)) await p.screenshot({ path: `/tmp/wq3/g7-${id}.png`, fullPage: true }); }
await p.goto('http://localhost:8777/'); await p.waitForTimeout(500);
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]')); await p.waitForTimeout(400);
const secs = await p.$$eval('.g-sec h2', a => a.map(x => x.textContent));
const n = await p.evaluate(() => window.GUIDES.length + '/' + window.GUIDES.filter(g => !g.cheese).length);
await p.fill('#g-q', 'holiday'); await p.waitForTimeout(400);
const hits = await p.$$eval('.gtile', a => a.slice(0, 8).map(x => x.textContent.slice(0, 30)));
await p.screenshot({ path: '/tmp/wq3/g7-search.png' });
console.log(JSON.stringify({ bad, secs, n, hits, errs }));
await b.close(); })();
