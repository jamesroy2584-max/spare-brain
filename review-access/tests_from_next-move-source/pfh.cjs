const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#hurt');await p.waitForTimeout(1200);
console.log(await p.$eval('#main',e=>e.innerText.slice(0,200)), await p.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id)), errs);
await p.goto('http://localhost:8777/#hx');await p.waitForTimeout(1200);console.log(await p.$eval('#main',e=>e.textContent));await b.close()})();
