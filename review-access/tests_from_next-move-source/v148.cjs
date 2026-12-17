const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=250)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:11,best:11,gold:5000,atk:true,seen:Date.now(),evP:null,sto:false,hp:null});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
const opts=()=>p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')));
const free=await p.evaluate(()=>{const f=[...document.querySelectorAll('#bw-grid .bw-b:not(.pp)')].map(x=>+x.dataset.bw);const m=window.__bwm.CR.qa().m;return f.filter(i=>!(i in m))[0];});
await p.evaluate((i)=>{const r=window.__bwm.CR.st();const P=window.__bwm.CR.PK;const ps=P.ps();ps.s.sm=2;ps.pts=4;r.pk={t:'peril',k:'hole',sc:'hole',b:i,safe:false};P.render();},free);await W(300);
o.before=await opts();
// A: Lv button over the peril
await p.click('.cr-lvb');await W(300);o.statsOpen=await p.$eval('#cr-ev h3',e=>e.textContent);o.backLbl=await p.$eval('#cr-ev [data-pkgo]',e=>e.textContent);
await p.click('#cr-ev [data-pk="st_sm"]');await W(150);await p.click('#cr-ev [data-pk="st_sm"]');await W(150);
await p.click('#cr-ev [data-pkgo]');await W(300);o.afterA=await opts();o.title=await p.$eval('#cr-ev h3',e=>e.textContent);
// B: lower again, raise from the Bag
await p.evaluate(()=>{const P=window.__bwm.CR.PK;P.ps().s.sm=2;P.ps().pts=2;P.render();});await W(200);
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await W(400);
await p.click('#cr-bag [data-pk="st_sm"]');await W(150);await p.click('#cr-bag [data-pk="st_sm"]');await W(150);
await p.evaluate(()=>window.__bwm.CR.closeAll());await W(300);o.afterB=await opts();
await p.screenshot({path:'/tmp/wq3/v148.png'});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
