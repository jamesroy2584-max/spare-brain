const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const seed=async(x,clk={})=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(([x,clk])=>{const S=JSON.parse(localStorage.nextmove);S.clk.rpg=Object.assign(S.clk.rpg,x);Object.assign(S.clk,clk);localStorage.nextmove=JSON.stringify(S);},[x,clk]);await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
// 1. Shop armor + wing button
await seed({on:true,fl:20,best:20,top:20,gold:200000,own:5,eq:5,up:{whet:5},pr:20,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,arm:0,asn:50,ws:{},rel:{},tro:{},cand:false,wg:null,ach:{}},{bwa:'off',snd:'off'});
await p.click('[data-cr="shop"]');await p.waitForTimeout(200);o.armShop=await p.$eval('#cr-shop',e=>e.textContent.match(/Next armor.{0,40}/)?.[0]);
for(let i=0;i<5;i++){const bt=await p.$('[data-buya]');if(bt)await bt.click();await p.waitForTimeout(80);}
o.arm=(await R()).arm;await p.screenshot({path:'/tmp/wq3/w-shop.png'});await p.click('#cr-back');await p.waitForTimeout(200);
o.wingBtn=!!await p.$('[data-cr="wing"]');await p.click('[data-cr="wing"]');await p.waitForTimeout(400);
o.hudFl=await p.$eval('.cr-ban-n',e=>e.textContent);o.say=await p.$eval('#bw-say',e=>e.textContent);
o.mons=await p.evaluate(()=>0);
await p.screenshot({path:'/tmp/wq3/w-enter.png'});
// 2. auto run through wing
await p.click('#bw-auto');await p.click('#bw-auto');
let hpDrops=0,last=null,says=new Set(),t0=Date.now();
while(Date.now()-t0<150000){await p.waitForTimeout(1000);const r=await R();if(last!=null&&r.hp!=null&&r.hp<last)hpDrops++;last=r.hp;says.add(await p.$eval('#bw-say',e=>e.textContent));if(!r.wg)break;}
const r=await R();o.after={wg:r.wg,ws:r.ws,rel:r.rel,cand:r.cand,tro:r.tro,wc:r.wc,hpDrops,ko:r.ko,asnN:r.asnN};
o.says=[...says].filter(s=>/Wing|wing|RELIC|Butler|armor|Candelabra|knocked/.test(s)).slice(0,12);
await p.screenshot({path:'/tmp/wq3/w-done.png'});
await p.click('#bw-auto');// off
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);await p.$eval('.cr-rel',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'/tmp/wq3/w-bag.png'});
o.bagEq=await p.$$eval('#cr-bag [data-eq]',e=>e.map(x=>x.dataset.eq));
await p.click('#cr-back');
// 3. wall guard
await seed({fl:90,best:90,top:90,gold:0,own:0,eq:0,up:{},pr:0,arm:0,ws:{},asn:0,hp:null,wg:null,akN:0,akFl:0},{bwa:'steady'});
let t1=Date.now(),stopped=false;while(Date.now()-t1<120000){await p.waitForTimeout(1500);const t=await p.$eval('#bw-auto',e=>e.textContent);if(t.includes('Off')){stopped=true;break;}}
o.wall={stopped,btn:await p.$eval('#bw-auto',e=>e.textContent),say:await p.$eval('#bw-say',e=>e.textContent),fl:(await R()).fl};
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
