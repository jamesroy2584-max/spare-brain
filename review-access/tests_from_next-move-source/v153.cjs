const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:30,best:30,top:30,gold:0,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,mat:{gl:20,sc:1,em:0,gm:0,tf:0}});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
const tag=()=>p.evaluate(()=>!!document.querySelector('[data-cr="shop"] .cr-fgr'));
o.t0=await tag();await p.screenshot({path:'/tmp/wq3/v153.png'});
await p.evaluate(()=>document.querySelector('[data-cr="shop"]').click());await W(400);
let n=0;for(let i=0;i<8;i++){const d=await p.$eval('[data-pk="fgw"]',e=>e.disabled).catch(()=>true);if(d)break;await p.click('[data-pk="fgw"]');await W(150);n++;}
o.forged=n;o.mat=await p.evaluate(()=>window.__bwm.CR.st().mat);
await p.evaluate(()=>window.__bwm.CR.closeAll());await W(300);o.t1=await tag();
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
