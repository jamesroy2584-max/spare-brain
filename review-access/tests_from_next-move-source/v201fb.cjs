const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const w=(ms=400)=>p.waitForTimeout(ms);const r={};
await p.goto('http://localhost:8777/?qa');await w(1200);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="tools"]');await w();r.toolsFb=await p.locator('.fb-box a').getAttribute('href');
await p.locator('.fb-box').scrollIntoViewIfNeeded();await p.evaluate(()=>window.scrollBy(0,120));await w(200);await p.screenshot({path:'/tmp/v200/fb_tools.png'});
await p.locator('[data-tool="more"]').click();await w();r.moreFb=await p.locator('.fb-box').count();
await p.locator('.fb-box').scrollIntoViewIfNeeded();await w(200);await p.screenshot({path:'/tmp/v200/fb_more.png'});
console.log(JSON.stringify(r));console.log('errs',JSON.stringify(errs));await b.close();})();
