const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
// journal
await seed({on:true,fl:3,best:20,top:20,gold:3000,own:1,eq:1,up:{},arm:0,atk:true,seen:Date.now(),sto:false,hp:null,evP:null,asn:50,
 hz:{h_moth:1},jr:{h_moth:2,h_moth2:1},hc:{"h_moth:0":"\"The softest thing in the dungeon,\" she says.","h_moth2:2":"She thinks about it, curls up and sleeps. +3 health."},hkBy:{moth:1}});
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);
o.abuyChips=await p.$$eval('[data-cr^="abuy"]',e=>e.map(x=>x.textContent));
await p.click('[data-cr="abuy1"]');await p.waitForTimeout(200);
await p.$eval('.cr-hj details',d=>{d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(200);
o.jr=await p.$eval('.cr-hjl',e=>e.innerText.replace(/\s+/g,' ').slice(0,600));await p.screenshot({path:'/tmp/wq3/j1.png'});
await p.click('#cr-back');await p.waitForTimeout(200);
o.saved=(await R()).abuy;
// auto run
await p.click('#bw-auto');await p.click('#bw-auto');let says=new Set();const t0=Date.now();
while(Date.now()-t0<70000){await p.waitForTimeout(700);const s=await p.$eval('#bw-say',e=>e.textContent);if(/Auto-buy/.test(s))says.add(s);if(says.size>=2)break;}
const r=await R();o.says=[...says];o.after={gold:r.gold,own:r.own,eq:r.eq,arm:r.arm,up:r.up,abN:r.abN,fl:r.fl};
await p.click('#bw-auto');
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
