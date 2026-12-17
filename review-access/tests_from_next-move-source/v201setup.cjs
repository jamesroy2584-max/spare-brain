// v201: first-run setup + what you see + axe
const { chromium } = require('/home/user/node_modules/playwright');
const AXE=require('fs').readFileSync('/home/user/node_modules/axe-core/axe.min.js','utf8');
(async()=>{const b=await chromium.launch();const errs=[];const r={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
const w=(ms=300)=>p.waitForTimeout(ms);
await p.goto('http://localhost:8777/?setup');await w(1500);
r.view=await p.evaluate(()=>document.body.dataset.view);r.h1=await p.locator('.pk h1').innerText().catch(()=>'none');
r.tabsVisible=await p.locator('.tabs').isVisible();r.toast=await p.locator('.toast:visible').count();
await p.screenshot({path:'/tmp/v200/setup.png'});
await p.addScriptTag({content:AXE});r.axeSetup=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa']})).violations.map(v=>v.id+':'+v.nodes.length));
await p.click('[data-pk="health"]');await p.click('[data-pk="money"]');await w(100);await p.screenshot({path:'/tmp/v200/setup_ticked.png'});
await p.click('#pk-done');await w(600);
r.after=await p.evaluate(()=>document.body.dataset.view);
r.tabs=await p.$$eval('.tabs button',bs=>bs.filter(x=>!x.hidden).map(x=>x.textContent.trim()));
r.pick=await p.evaluate(()=>JSON.parse(localStorage.nextmove).pick);
await p.reload();await w(1200);r.again=await p.evaluate(()=>document.body.dataset.view);
await p.click('.tabs [data-view="tools"]');await w();r.moneyTile=await p.locator('[data-tool="money"]').count();
await p.locator('[data-tool="more"]').click();await w(500);
await p.locator('.pk-set').scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,-90));await w(200);await p.screenshot({path:'/tmp/v200/whatyousee.png'});
await p.click('.pk-row:has([data-pk="toys"])');await w(300);r.tabs2=await p.$$eval('.tabs button',bs=>bs.filter(x=>!x.hidden).map(x=>x.textContent.trim()));
// show everything path
const p2=await (await b.newContext({viewport:{width:412,height:917},serviceWorkers:'block'})).newPage();p2.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p2.goto('http://localhost:8777/?setup');await p2.waitForTimeout(1200);await p2.click('#pk-all');await p2.waitForTimeout(500);
r.all=await p2.$$eval('.tabs button',bs=>bs.filter(x=>!x.hidden).length);
console.log(JSON.stringify(r,null,1));console.log('errs',JSON.stringify(errs));await b.close();})();
