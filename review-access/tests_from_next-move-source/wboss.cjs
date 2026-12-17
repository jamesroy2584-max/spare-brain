const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:20,best:20,top:20,gold:1000,own:5,eq:5,up:{whet:5},pr:20,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,arm:5,ws:{hood:1,cloak:1,lantern:1},rel:{},tro:{},cand:false,wg:{fl:5},ach:{}});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
o.warn=await p.$eval('#cr-warn',e=>e.hidden?'':e.textContent);
// pop until boss revealed
for(let i=0;i<60;i++){if(await p.$('.bw-b.boss'))break;const el=await p.$('#bw-grid .bw-b:not(.pp)');await el.dispatchEvent('pointerdown');await p.waitForTimeout(30);}
await p.waitForTimeout(400);o.bossSay=await p.$eval('#bw-say',e=>e.textContent);await p.screenshot({path:'/tmp/wq3/w-boss.png'});
let says=[];for(let i=0;i<300;i++){const f=await p.$('.bw-b.boss');if(!f)break;await f.dispatchEvent('pointerdown');await p.waitForTimeout(25);}
for(let i=0;i<60;i++){const el=await p.$('#bw-grid .bw-b:not(.pp)');if(!el)break;await el.dispatchEvent('pointerdown');await p.waitForTimeout(30);}
await p.waitForTimeout(300);says.push(await p.$eval('#bw-say',e=>e.textContent));await p.waitForTimeout(1500);says.push(await p.$eval('#bw-say',e=>e.textContent));
const r=await R();console.log(JSON.stringify(says));o.r={wg:r.wg,rel:r.rel,cand:r.cand,tro:r.tro,wc:r.wc};o.says=says;
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);const e6=await p.$(`#cr-bag [data-eq="6"]`);o.e6=!!e6;if(e6)await e6.click();await p.waitForTimeout(200);o.eq=(await R()).eq;o.hudW=await p.$eval('.cr-w',e=>e.textContent);
await p.$eval('#cr-bag .cr-list',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'/tmp/wq3/w-bag2.png'});
await p.click('#cr-back');await p.click('[data-cr="ach"]');await p.waitForTimeout(200);o.ach=await p.$eval('#cr-ach p',e=>e.textContent);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
