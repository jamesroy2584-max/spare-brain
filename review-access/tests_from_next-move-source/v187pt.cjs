const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.click('#hc-wrap [data-hc="ok"]').catch(()=>{});
await p.click('.tabs [data-view=fit]');await p.waitForTimeout(300);
const r={};
await p.click('#fx-all summary').catch(()=>{});await p.waitForTimeout(200);
await p.click('[data-fxcat="pt"]');await p.waitForTimeout(200);r.rows=await p.$$eval('.fx-row',a=>a.map(x=>x.dataset.fx));
await p.locator('.fx-row').first().scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,-120));await p.screenshot({path:'/tmp/wq3/pt_list.png'});
await p.click('[data-fx="clam"]');await p.waitForTimeout(1500);r.title=await p.innerText('h1');await p.screenshot({path:'/tmp/wq3/pt_clam.png'});
r.figs={};for(const id of ['pbreath','clam','sideer','sideab','pretract','proneY','proneT','proneI'])r.figs[id]=await p.evaluate(i=>NMFig.has(i)&&!!NMFig.cap(i),id);
await p.click('#fx-list');await p.waitForTimeout(200);
// start the track
const t=p.locator('[data-ptrack="pt"]');r.trackBtn=await t.count();
if(r.trackBtn){await t.scrollIntoViewIfNeeded();await t.click();await p.waitForTimeout(300);r.plan=await p.$$eval('[data-pmv]',a=>a.map(x=>x.innerText.replace(/\s+/g,' ')));await p.locator('.fx-plan').screenshot({path:'/tmp/wq3/pt_plan.png'});}
r.errs=errs;console.log(JSON.stringify(r,null,1));await b.close();})();
