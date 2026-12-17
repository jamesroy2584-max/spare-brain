const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();
await p.goto('http://localhost:8777/#click');await p.waitForTimeout(700);await p.click('#clk-sb');await p.click('[data-sb="mix.game"]');await p.click('#clk-sb');await p.waitForTimeout(200);
for(let i=0;i<3;i++){await p.dispatchEvent('#clk-btn','pointerdown');await p.dispatchEvent('#clk-btn','pointerup');await p.waitForTimeout(80);}
await p.evaluate(()=>window.scrollTo(0,0));await p.$eval('#clk-btn',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/v80_stage.png'});await b.close();})();
