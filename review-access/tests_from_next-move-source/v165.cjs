const { chromium } = require('/home/user/node_modules/playwright');
(async () => { const b = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']}); const p = await b.newPage({ viewport: { width: 412, height: 917 }, deviceScaleFactor: 2 });
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('http://localhost:8777/#game'); await p.waitForTimeout(1200);
const vis = await p.isVisible('#tg-stage');
await p.click('#ts-menu'); await p.waitForTimeout(300);
await p.screenshot({path:'/tmp/wq3/v165-menu.png'});
const chips = await p.$$eval('#tg-snd button', a=>a.map(x=>x.textContent+':'+x.getAttribute('aria-checked')));
await p.click('#tg-snd [data-tgs="notes"]'); await p.waitForTimeout(200);
const saved = await p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.tgs);
await p.click('#tg-snd [data-tgs="wood"]'); await p.click('#tg-snd [data-tgs="drum"]'); await p.click('#tg-snd [data-tgs="boop"]'); await p.click('#tg-snd [data-tgs="ding"]'); await p.click('#tg-snd [data-tgs="clicker"]');await p.click('#tg-snd [data-tgs="notes"]');
await p.click('#ts-back'); await p.waitForTimeout(300); if (await p.isVisible('#ts-sheet')) { await p.click('#ts-back'); await p.waitForTimeout(300); }
await p.click('#tg-go'); await p.waitForTimeout(300);
for (let i=0;i<5;i++){ await p.click('#tg-dot',{force:true}); await p.waitForTimeout(150);} 
const score = await p.textContent('#tg-score');
console.log(JSON.stringify({vis,chips,saved,score,errs})); await b.close(); })();
