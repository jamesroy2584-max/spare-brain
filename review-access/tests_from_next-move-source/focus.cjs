const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:5,gold:0,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,fc:20,rs:{},wt:0,asn:50});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
o.fc0=await p.$eval('#cr-fc',e=>e.textContent);
// force wisp
await p.evaluate(()=>{document.querySelector('#bw-new').click();const Rr=Math.random;let c=0;Math.random=()=>{c++;return c===1?0.9:c===2?0.01:Rr()};setTimeout(()=>Math.random=Rr,60);});
await p.waitForTimeout(300);o.wispSay=await p.$eval('#bw-say',e=>e.textContent);o.wisp=await p.$$eval('.bw-b.wisp',e=>e.length);
await p.screenshot({path:'/tmp/wq3/f-wisp.png'});
const hops=[];for(let i=0;i<5;i++){const w=await p.$('.bw-b.wisp');if(!w){hops.push('none');break;}await w.dispatchEvent('pointerdown');await p.waitForTimeout(200);hops.push(await p.$eval('#bw-say',e=>e.textContent));}
o.hops=hops;let r=await R();o.wt=r.wt;o.fc1=r.fc;o.fcTxt=await p.$eval('#cr-fc',e=>e.textContent);
// force hare
await p.evaluate(()=>{document.querySelector('#bw-new').click();const Rr=Math.random;let c=0;Math.random=()=>{c++;return c===1?0.004:c===3?0.9:Rr()};setTimeout(()=>Math.random=Rr,60);});
await p.waitForTimeout(300);
let hareSay=null;for(let i=0;i<60;i++){const el=await p.$('#bw-grid .bw-b:not(.pp)');if(!el)break;await el.dispatchEvent('pointerdown');await p.waitForTimeout(40);const t=await p.$eval('#bw-say',e=>e.textContent);if(/Moon Hare\./.test(t)&&!hareSay){hareSay=t;await p.screenshot({path:'/tmp/wq3/f-hare.png'});break;}}
o.hareSay=hareSay;
for(let i=0;i<200;i++){const f=await p.$('.bw-b.foe');if(!f)break;await f.dispatchEvent('pointerdown');await p.waitForTimeout(25);}
o.after=await p.$eval('#bw-say',e=>e.textContent);r=await R();o.rs=r.rs;o.rel=r.rel;
// auto drains focus
const f0=(await R()).fc;await p.click('#bw-auto');await p.waitForTimeout(6000);o.fcAuto=[f0,(await R()).fc,await p.$eval('#cr-fc',e=>e.textContent)];await p.click('#bw-auto');await p.click('#bw-auto');
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
