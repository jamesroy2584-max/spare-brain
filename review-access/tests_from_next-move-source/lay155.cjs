const {chromium}=require('/home/user/node_modules/playwright');
const H=+process.env.H||917, Z=process.env.Z||'h', TAG=process.env.T||'a';
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:H},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((Z)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:39,best:39,top:39,pr:6,gold:500,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,difSeen:true,dif:1});S.clk.bwa='off';S.clk.snd='off';S.clk.bwz=Z;localStorage.nextmove=JSON.stringify(S);},Z);
await p.goto('http://localhost:8777/?qa#wrap');if(process.env.F)await p.addStyleTag({content:'html{font-size:'+process.env.F+'%!important}'});await W(1200);
// tap goblin until hurt
for(let i=0;i<40;i++){await p.evaluate(()=>{const f=document.querySelector('#bw-grid .bw-b.gob')||document.querySelector('#bw-grid .bw-b:not(.pp)');if(f)f.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});await W(40);}
const R=await p.evaluate(()=>{const q=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [s,Math.round(r.top),Math.round(r.bottom),e.hidden||getComputedStyle(e).display=='none'?'hid':''];};return [q('.cr-ban'),q('.cr-stats'),q('#cr-me'),q('.cr-snack'),q('#bwg-play'),q('#bwg-frame'),q('#bw-grid'),q('.bwg-msg'),q('#cr-warn'),q('.bwg-bar'),document.querySelector('.cr-ban')?.textContent.slice(0,80),document.querySelector('#cr-warn')?.textContent.slice(0,80)];});
console.log(JSON.stringify(R));await p.screenshot({path:`/tmp/wq3/lay-${TAG}.png`});console.log(errs);await b.close();})();
