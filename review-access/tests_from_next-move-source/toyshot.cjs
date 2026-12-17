const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})).newPage();const U='http://localhost:8777/';
await p.goto(U);await p.waitForTimeout(600);await p.$eval('.toy-row',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wq3/ts1.png'});
await p.goto(U+'?a=1#toys');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/wq3/ts2.png'});
await p.evaluate(()=>{const k='nextmove';const S=JSON.parse(localStorage[k]||'{"tasks":[]}');S.sitrep={time:30,fuel:2,loc:'home',body:1,head:['bored'],fire:'none',at:Date.now()};localStorage[k]=JSON.stringify(S);});
await p.goto(U+'?a=2');await p.waitForTimeout(600);await p.$eval('.toy-also',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wq3/ts3.png'});
await p.goto(U+'?a=3#wrap');await p.waitForTimeout(600);await p.click('#clk-more');await p.$eval('#clk-link',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:'/tmp/wq3/ts4.png'});
await b.close();})();
