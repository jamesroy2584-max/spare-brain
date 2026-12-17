const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const p=await (await b.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(700);await p.screenshot({path:'/tmp/wq3/n-dtoday.png'});
await p.click('.tabs [data-view=tools]');await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wq3/n-dtools.png'});
const q=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();q.on('pageerror',e=>errs.push(e.message));
await q.goto('http://localhost:8777/');await q.waitForTimeout(500);await q.click('.tabs [data-view=tools]');await q.click('[data-ts="1.25"]');await q.waitForTimeout(200);await q.click('.tabs [data-view=brief]');await q.click('#sr-new');await q.waitForTimeout(200);await q.screenshot({path:'/tmp/wq3/n-big-q.png'});
for(let i=0;i<4;i++){await q.click('#sr-skip');await q.waitForTimeout(60);}await q.click('#sr-finish');await q.waitForTimeout(300);await q.evaluate(()=>scrollTo(0,1e6));await q.waitForTimeout(200);await q.screenshot({path:'/tmp/wq3/n-big-planbot.png'});
console.log(errs);await b.close()})();
