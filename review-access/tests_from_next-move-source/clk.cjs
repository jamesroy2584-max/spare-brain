const { chromium } = require('/home/user/node_modules/playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
await p.goto('http://localhost:8777/'); await p.waitForTimeout(700);
// seed 10 days of history ~40/day
await p.evaluate(() => { const s = JSON.parse(localStorage.getItem('nextmove') || 'null'); });
await p.click('.tabs [data-view=toys]').then(()=>p.click('[data-clk]')); await p.waitForTimeout(300);
const btn = await p.$('#clk-btn'); const bb = await btn.boundingBox();
await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await p.waitForTimeout(60);
await p.screenshot({ path: '/tmp/wq3/clk-down.png' }); await p.mouse.up(); await p.waitForTimeout(200);
await p.screenshot({ path: '/tmp/wq3/clk-up.png' });
for (let i = 0; i < 9; i++) { await p.mouse.down(); await p.mouse.up(); }
await p.keyboard.press('Space');
const n1 = await p.textContent('#clk-n');
await p.click('#clk-close'); await p.waitForTimeout(1000);
const stored = await p.evaluate(() => JSON.parse(localStorage.getItem('nextmove')).clk);
// seed history so today is high
await p.goto('about:blank'); await p.addInitScript(() => { if (location.hash !== '#click') return; const s = JSON.parse(localStorage.getItem('nextmove')); const iso = (o) => { const d = new Date(); d.setDate(d.getDate() + o); return d.toLocaleDateString('en-CA'); }; for (let i = 1; i <= 10; i++) s.clk.d[iso(-i)] = 30 + i * 3; s.clk.d[iso(0)] = 240; s.clk.tag[iso(-3)] = 'excited'; localStorage.setItem('nextmove', JSON.stringify(s)); });
await p.goto('http://localhost:8777/#click'); await p.waitForTimeout(700);
const open = await p.evaluate(() => document.querySelector('#clk').open);
await p.click('#clk-more'); await p.waitForTimeout(200);
const read = await p.textContent('.clk-read'); console.log('READ', read, await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('nextmove')).clk.d)));await p.click('[data-clk-tag="stressed"]'); await p.waitForTimeout(100);
await p.click('[data-k="clack"]');
await p.screenshot({ path: '/tmp/wq3/clk-stats.png', fullPage: true });
const st2 = await p.evaluate(() => JSON.parse(localStorage.getItem('nextmove')).clk);
await p.goto('about:blank'); await p.goto('http://localhost:8777/#g=stim'); await p.waitForTimeout(500);
const gbtn = await p.$$eval('[data-clk]', a => a.map(x => x.textContent));
console.log(JSON.stringify({ n1, storedD: stored.d, open, read, tag: st2.tag, snd: st2.snd, gbtn, errs }, null, 1));
await b.close(); })();
