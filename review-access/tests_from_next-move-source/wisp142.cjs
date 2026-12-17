const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:5,gold:0,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,fc:20,rs:{},wt:0,asn:50});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);
o.fc0=await p.$eval('#cr-fc',e=>e.textContent);
// force wisp
await p.evaluate(()=>{document.querySelector('#bw-new').click();const Rr=Math.random;let c=0;Math.random=()=>{c++;return c===1?0.9:c===2?0.01:Rr()};setTimeout(()=>Math.random=Rr,60);});
await p.waitForTimeout(300);
const Q=()=>p.evaluate(()=>{const q=window.__bwm.CR.qa();return {i:q.wisp?.i,n:q.wisp?.n,clash:q.wisp?q.wisp.i in q.m:null,k:Object.values(q.m)[0]}});
o.start=await Q();o.hops=[];
// force the clash: hide a goblin under the wisp, then pop it
await p.evaluate(()=>{const q=window.__bwm.CR.qa();const k=Object.values(q.m).find(v=>!['boss','mimic','toad','hare'].includes(v))||'grub';q.m[q.wisp.i]=k;});
await p.dispatchEvent('.bw-b.wisp','pointerdown');await p.waitForTimeout(400);
o.afterClash=await Q();o.say=await p.$eval('#bw-say',e=>e.textContent);
// beat any foe so pops are normal; then follow remaining hops checking no clash
for(let i=0;i<30;i++){const s=await Q();if(!s.i&&s.i!==0)break;o.hops.push(s.clash);await p.dispatchEvent('.bw-b.wisp','pointerdown');await p.waitForTimeout(150);}
o.end=await Q();o.wt=(await R()).wt;
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
