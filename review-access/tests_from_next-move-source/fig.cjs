const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);await p.click('.sr-intro [data-fit]');await p.waitForTimeout(300);
const ok=[];
const n=await p.evaluate(()=>NMFig.ids().length);ok.push(['ids',n]);
// every exercise in the library has a figure
let miss=[],all=0;for(const c of ['seat','bal','body','kb','band','yoga','cardio']){await p.click(`[data-fxcat="${c}"]`);await p.waitForTimeout(150);const r=await p.evaluate(()=>[...document.querySelectorAll('.fx-row[data-fx]')].map(b=>b.dataset.fx).map(id=>[id,NMFig.has(id)]));all+=r.length;miss.push(...r.filter(x=>!x[1]).map(x=>x[0]));if(c==='seat')await p.screenshot({path:'/tmp/wq3/fig_list.png'});await p.click(`[data-fxcat="${c}"]`).catch(()=>{});await p.waitForTimeout(100);}ok.push(['rows',all,'missing',miss]);await p.click('[data-fxcat="body"]');await p.waitForTimeout(150);
ok.push(['thumbs',await p.locator('.fx-th svg').count()]);
const first=p.locator('.fx-row[data-fx]').first();await first.click();await p.waitForTimeout(600);
ok.push(['fig',await p.locator('figure[data-fig]').count()]);ok.push(['cap',await p.locator('figure[data-fig] .fig-cap').textContent()]);ok.push(['allcap',await p.evaluate(()=>NMFig.ids().filter(i=>!NMFig.cap(i)))]);
const d1=await p.locator('figure[data-fig] .fbody').innerHTML();await p.waitForTimeout(700);const d2=await p.locator('figure[data-fig] .fbody').innerHTML();ok.push(['animates',d1!==d2]);
await p.screenshot({path:'/tmp/wq3/fig_ex.png'});
await p.locator('.fig-btn').click();await p.waitForTimeout(100);const e1=await p.locator('figure[data-fig] .fbody').innerHTML();await p.waitForTimeout(600);ok.push(['paused',e1===await p.locator('figure[data-fig] .fbody').innerHTML(), await p.locator('.fig-st').textContent()]);
await p.locator('.fig-btn').click();
// render every exercise in each key pose without NaN
ok.push(['nan',await p.evaluate(()=>NMFig.ids().filter(id=>{const B=NMFig.build(id);for(let t=0;t<12000;t+=137){const s=NMFig.svg(id,NMFig.poseAt(B,t),'');if(/NaN|undefined/.test(s))return true}return false}))]);
// reduced motion
const c2=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const q=await c2.newPage();await q.goto('http://localhost:8777/');await q.waitForTimeout(500);await q.click('.sr-intro [data-fit]');await q.waitForTimeout(300);await q.click('[data-fxcat="seat"]');await q.waitForTimeout(150);await q.locator('.fx-row[data-fx]').first().click();await q.waitForTimeout(300);ok.push(['reduced',await q.locator('.fig-steps svg').count(),await q.locator('.fig-steps .fig-cap').count()]);
console.log(JSON.stringify(ok),errs);await b.close();})();
