const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:1,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.setDefaultTimeout(4000);const hc=()=>p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});const w=(ms=300)=>p.waitForTimeout(ms);const Y=()=>p.evaluate(()=>Math.round(scrollY));const r={};
await p.goto('http://localhost:8777/');await w(700);await hc();
// guides list -> guide -> header Back, and in-page back
await p.click('.tabs [data-view="tools"]');await w();await p.click('[data-tool="guides"]');await w(500);
const tile=p.locator('.gtile').nth(30);await tile.scrollIntoViewIfNeeded();await w();const y0=await Y();await tile.click();await w();r.guideTop=await Y();
await p.click('#b-back');await w(400);r.guides=[y0,await Y()];
await p.locator('.gtile').nth(40).scrollIntoViewIfNeeded();await w();const y1=await Y();await p.locator('.gtile').nth(40).click();await w();
await p.goBack();await w(500);r.swipe=[y1,await Y()];
// exercise: open browse fold, scroll, open move, ← Exercise
await p.click('.tabs [data-view="fit"]');await w();await p.click('#fx-all summary');await w();const mv=p.locator('.fx-row[data-fx]').nth(25);await mv.scrollIntoViewIfNeeded();await w();const y2=await Y();await mv.click();await w();
await p.click('#fx-list');await w(400);r.fit=[y2,await Y(),await p.evaluate(()=>document.querySelector('#fx-all').open)];
// forward tab tap still starts at top
await p.click('.tabs [data-view="health"]');await w();r.healthTop=await Y();
console.log(JSON.stringify(r));console.log('errs',JSON.stringify(errs));await b.close();})();
