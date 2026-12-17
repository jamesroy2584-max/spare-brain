const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.click('.tabs [data-view="guides"]');await p.waitForTimeout(500);
await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3')].find(x=>x.textContent.includes('Home tech'));h.scrollIntoView({block:'start'});window.scrollBy(0,-70)});await p.waitForTimeout(1500);
await p.screenshot({path:'/tmp/wq3/v83_tiles.jpg',quality:80});await b.close();})();
