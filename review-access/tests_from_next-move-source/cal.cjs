const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
for (const [w,h] of [[412,917],[360,740]]) {
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',isMobile:true,hasTouch:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
await p.click('#bwg-menu');await p.waitForTimeout(200);r[w+'tile']=await p.$eval('#bw-calb',e=>e.innerText.replace(/\n/g,' | '));
await p.screenshot({path:`/tmp/wq3/cal_${w}_menu.png`});
await p.click('#bw-calb');await p.waitForTimeout(250);r[w+'title']=await p.$eval('#bwg-sh-t',e=>e.textContent);
r[w+'events']=await p.$$eval('#bw-cal .cal-ev',x=>x.map(e=>e.querySelector('h4').textContent+' / '+e.querySelector('.cal-w').textContent));
await p.screenshot({path:`/tmp/wq3/cal_${w}_a.png`});await p.$eval('#bwg-body',e=>e.scrollTop=700);await p.screenshot({path:`/tmp/wq3/cal_${w}_b.png`});
await p.click('#bw-cal-hol');await p.waitForTimeout(150);r[w+'hol']=await p.$eval('#bw-cal-hol',e=>e.textContent);await p.click('#bw-cal-hol');
await p.click('#bwg-up');await p.waitForTimeout(150);r[w+'up']=[await p.$eval('#bw-cal',e=>e.hidden),await p.$eval('#bwg-tiles',e=>!e.hidden)];
await p.click('#bw-calb');await p.click('#cr-back');await p.waitForTimeout(150);r[w+'closed']=[await p.$eval('#bwg-sheet',e=>e.hidden),await p.$eval('#bw-cal',e=>e.hidden)];
await ctx.close();}
// a quiet date: mock Feb 20
const ctx=await b.newContext({viewport:{width:412,height:917},serviceWorkers:'block'});const p=await ctx.newPage();
await p.clock.setFixedTime(new Date(2027,1,20,12));await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.click('#bwg-menu');r.feb=await p.$eval('#bw-calb',e=>e.innerText.replace(/\n/g,' | '));await p.click('#bw-calb');r.febNow=await p.$eval('#bw-cal',e=>e.querySelector('h3+p')?.textContent);r.febFirst=await p.$$eval('#bw-cal .cal-ev h4',x=>x.slice(0,3).map(e=>e.textContent));
await p.clock.setFixedTime(new Date(2026,11,31,12));await p.goto('http://localhost:8777/?x#wrap');await p.waitForTimeout(900);await p.click('#bwg-menu');await p.click('#bw-calb');r.nye=await p.$$eval('#bw-cal .cal-ev',x=>x.slice(0,2).map(e=>e.querySelector('h4').textContent+' / '+e.querySelector('.cal-w').textContent));
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
