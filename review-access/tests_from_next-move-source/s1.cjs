const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,vp] of [['m',{width:375,height:800}],['d',{width:1280,height:850}]]){const p=await (await b.newContext({viewport:vp,serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(n+e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.screenshot({path:`/tmp/wq3/start-${n}.png`,fullPage:true});
await p.click('#sos-open');await p.waitForTimeout(200);await p.click('[data-tri="animal"]');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/wq3/tri-${n}.png`});
await p.click('[data-guide="bear"]');await p.waitForTimeout(400);console.log(n,'guide',await p.textContent('h1'));
await p.click('#g-back');await p.waitForTimeout(300);console.log(n,'back shows',await p.textContent('.tri h2'));
await p.click('#tri-back');await p.click('[data-tri="poison"]');await p.waitForTimeout(300);console.log(n,'poison links',await p.$$eval('.tri a',x=>x.map(a=>a.href)));
await p.click('#tri-back');await p.click('[data-guide="cpr"]');await p.waitForTimeout(300);console.log(n,'cpr',await p.textContent('h1'));
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.click('#b-sos');await p.waitForTimeout(300);console.log(n,'sos ->',await p.textContent('.tri h2'));
console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));}
console.log('ERR',errs);await b.close();})();
