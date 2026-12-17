const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8777'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=250)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:24,best:24,pr:1,gold:5000,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,mat:{gl:13,sc:2,em:0,gm:0,tf:0}});S.clk.bwa='off';S.clk.snd='off';S.tasks=S.tasks||[];S.tasks.push({id:'zz',title:'Keep me'});localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await W(400);
await p.evaluate(()=>{const d=document.querySelector('.cr-gsv');d.open=true;d.scrollIntoView({block:'center'});});await W(200);
await p.click('[data-cr="svc"]');await W(300);o.btn=await p.$eval('[data-cr="svc"]',e=>e.textContent);
const code=await p.evaluate(()=>navigator.clipboard.readText());o.len=code.length;o.pre=code.slice(0,6);
// wreck the game, then load
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.fl=1;r.best=1;r.gold=0;r.mat={gl:0};});
await p.fill('#cr-svin','junk');await p.click('[data-cr="svl"]');await W(100);o.bad=await p.$eval('#cr-svmsg',e=>e.textContent);
await p.fill('#cr-svin','  '+code+'\n');await p.click('[data-cr="svl"]');await W(100);o.ask=await p.$eval('#cr-svmsg',e=>e.textContent);o.b2=await p.$eval('[data-cr="svl"]',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/v150.png'});
o.flBefore=await p.evaluate(()=>window.__bwm.CR.st().fl);
await p.click('[data-cr="svl"]');await W(400);
o.after=await p.evaluate(()=>{const r=window.__bwm.CR.st();return [r.fl,r.best,r.pr,r.gold,r.mat.sc];});o.say=await p.$eval('#bw-say',e=>e.textContent);
await p.goto('http://localhost:8777/manifest.webmanifest');o.saved=await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);return [S.clk.rpg.fl,S.tasks.some(t=>t.id==='zz')];});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
