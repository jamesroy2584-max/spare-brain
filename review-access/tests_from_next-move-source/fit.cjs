const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);
await p.click('.tabs [data-view=fit]');await p.waitForTimeout(300);await p.click('#fx-all summary');await p.waitForTimeout(200);
const r={};r.cats=await p.$$eval('[data-fxcat]',a=>a.length);r.rows=await p.$$eval('.fx-row',a=>a.length);
await p.screenshot({path:'/tmp/wq3/fit_home.png'});
await p.click('[data-fxf="floor"]');r.noFloor=await p.$$eval('.fx-row',a=>a.length);await p.click('[data-fxf="floor"]');
await p.click('[data-fxcat="kb"]');r.kb=await p.$$eval('.fx-row',a=>a.length);
await p.click('[data-fx="kbgob"]');await p.waitForTimeout(200);
// set 2 sets x 2 reps, pace 2, weight 25
await p.fill('#fx-sets','2');await p.dispatchEvent('#fx-sets','change');
await p.fill('#fx-amt','2');await p.dispatchEvent('#fx-amt','change');
await p.click('[data-fxstep="wt"][data-d="5"]');await p.click('[data-fxstep="wt"][data-d="5"]');
await p.click('[data-fxpace="2"]');await p.click('[data-fxrest="30"]');
await p.screenshot({path:'/tmp/wq3/fit_ex0.png'});
await p.click('#fx-go');await p.waitForTimeout(4200);r.mid=await p.innerText('#fx-big');await p.screenshot({path:'/tmp/wq3/fit_run.png'});
await p.waitForTimeout(4000);r.phase1=await p.$eval('.fx-run',e=>e.className);r.sub=await p.innerText('#fx-sub');await p.screenshot({path:'/tmp/wq3/fit_rest.png'});
await p.click('#fx-skip');await p.click('#fx-go');await p.waitForTimeout(7500);
r.phase2=await p.$eval('.fx-run',e=>e.className);r.log=await p.$$eval('.fx-log li span',a=>a.map(x=>x.textContent));
await p.screenshot({path:'/tmp/wq3/fit_done.png',fullPage:true});
// tap mode
await p.click('#fx-fin');await p.click('[data-fxcat="seat"]');await p.click('[data-fx="smarch"]');await p.click('[data-fxpace="0"]');await p.click('#fx-go');
for(let i=0;i<5;i++){await p.click('#fx-tap');}r.tap=await p.innerText('#fx-big');await p.screenshot({path:'/tmp/wq3/fit_tap.png'});await p.click('#fx-end');await p.waitForTimeout(200);
r.tapLog=await p.$$eval('.fx-log li span',a=>a.map(x=>x.textContent));r.phaseT=await p.$eval('.fx-run',e=>e.className);
// hold, sided ok? plank 1x? use child pose: set amt 5
await p.click('[data-fxskip]').catch(()=>{});await p.click('#fx-skip').catch(()=>{});
await p.click('#fx-list');await p.click('[data-fxcat=""]');await p.click('[data-fx="mountain"]');await p.fill('#fx-amt','5');await p.dispatchEvent('#fx-amt','change');
await p.click('#fx-go');await p.waitForTimeout(9500);r.hold=await p.$eval('.fx-run',e=>e.className);r.holdLog=await p.$$eval('.fx-log li span',a=>a.map(x=>x.textContent));
await p.click('#fx-fin');await p.click('#b-back');await p.waitForTimeout(300);r.card=await p.$eval('.fx-card p',e=>e.textContent).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/fit_today.png',fullPage:true});
console.log(r,errs);const ok=r.cats===8&&r.mid&&r.phase1.includes('ph-rest')&&r.phase2.includes('ph-done')&&r.log.length===2&&r.log[0].includes('10 lb')&&r.tap==='5'&&r.tapLog[0].includes('5 reps')&&r.hold.includes('ph-done')&&r.holdLog.length===1&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
