const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(ms)=>p.waitForTimeout(ms);
await p.goto('http://localhost:8777/');await W(900);
o.homeBtn=await p.$$eval('[data-night]',a=>a.length);
await p.click('nav [data-view="tools"]').catch(async()=>{await p.click('[data-view="tools"]')});await W(500);o.view=await p.evaluate(()=>document.body.dataset.view);
o.tile=await p.$$eval('[data-kit="flash"]',a=>a.length);
if(o.tile){await p.click('[data-kit="flash"]');await W(400);o.open=await p.$eval('#kit',d=>[d.open,d.dataset.tool]);}
console.log(JSON.stringify({o,errs},null,0));await b.close()})();
