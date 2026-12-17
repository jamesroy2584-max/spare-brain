const {chromium}=require('/home/user/node_modules/playwright');(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:760},serviceWorkers:'block',hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const W=(t)=>p.waitForTimeout(t);const o={};
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:5,gold:5000,atk:true,seen:Date.now(),evP:null,sto:false,hp:null});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
await p.evaluate(()=>{window.__bwm.CR.PK.ps().pts=9;});
await p.click('.cr-lvb');await W(400);
await p.evaluate(()=>document.querySelector('#cr-ev').scrollTop=400);await W(200);
const st=()=>p.evaluate(()=>{const bx=document.querySelector('#cr-ev');const bs=[...bx.querySelectorAll('[data-pk^="st_"]')].map(e=>e.dataset.pk+':'+Math.round(e.getBoundingClientRect().top));return [bx.scrollTop,bs.join(' ')];});
o.box=await p.$eval("#cr-ev",e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]});o.s0=await st();
for(let i=0;i<3;i++){const bb=await p.evaluate(()=>{const v=[...document.querySelectorAll('#cr-ev [data-pk^="st_"]')].find(e=>{const r=e.getBoundingClientRect();const B=document.querySelector("#cr-ev").getBoundingClientRect();return r.top>B.top+20&&r.bottom<B.bottom-20});const r=v.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,v.dataset.pk]});o.hit=await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.tagName+"#"+e.id+"."+e.className+" "+(e.dataset.pk||"")},bb);await p.touchscreen.tap(bb[0],bb[1]);await W(250);o['t'+i]=[bb[2],...(await st())];}
await p.screenshot({path:'/tmp/wq3/st182.png'});o.errs=errs;o.pts=await p.evaluate(()=>window.__bwm.CR.PK.ps().pts);console.log(JSON.stringify(o,null,0));await b.close();})();
