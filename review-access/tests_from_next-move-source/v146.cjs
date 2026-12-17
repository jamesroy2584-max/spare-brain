const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8777'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:12,gold:300,atk:true,seen:Date.now(),evP:null,sto:false,tr:{map:1,sock:1}});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1000);
o.strip=await p.$eval('.cr-route',e=>e.textContent);o.stripH=await p.$eval('.cr-route',e=>e.getBoundingClientRect().height);
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.pk={t:'door',set:['elite','merchant','mystery']};window.__bwm.CR.PK.render();});await p.waitForTimeout(400);
o.fit=await p.evaluate(()=>{const box=document.querySelector('#cr-ev');const sk=box.querySelector('.cr-ev-skip');return {boxB:Math.round(box.getBoundingClientRect().bottom),skipB:Math.round(sk.getBoundingClientRect().bottom),scroll:box.scrollHeight-box.clientHeight};});
await p.screenshot({path:'/tmp/wq3/v146-doors.png'});
await p.click('[data-pkd="elite"]');await p.waitForTimeout(300);
// stories: each STX key shows a stat option
o.st={};
for(const k of ['cart','kid','puddle','guard','fortune','riddle','camp','sock','bard','map','box','union']){
  await p.evaluate((k)=>{const r=window.__bwm.CR.st();r.pk=null;r.gs=k==='union'?2:0;r.evP={k,ri:1,ord:[0,1,2]};window.__bwm.CR.show();},k);await p.waitForTimeout(150);
  o.st[k]=await p.$eval('#cr-ev .cr-stx',e=>e.textContent+(e.disabled?' [x]':'')).catch(()=>'NONE');
}
// raise stats and take one
await p.evaluate(()=>{const s=window.__bwm.CR.PK.ps().s;Object.keys(s).forEach(k=>s[k]=5);const r=window.__bwm.CR.st();r.evP={k:'camp',ri:1,ord:[0,1,2]};window.__bwm.CR.show();});await p.waitForTimeout(200);
await p.screenshot({path:'/tmp/wq3/v146-story.png'});
await p.click('#cr-ev .cr-stx');await p.waitForTimeout(300);o.res=await p.$eval('.cr-ev-res',e=>e.textContent);
await p.click('[data-ev=go]');await p.waitForTimeout(300);
// tally
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('.cr-tl').open=true;document.querySelector('.cr-tl').scrollIntoView();});await p.waitForTimeout(200);
await p.click('[data-pk="tlc"]');await p.waitForTimeout(300);o.tl=await p.$eval('.cr-tlt',e=>e.value);o.copyBtn=await p.$eval('[data-pk="tlc"]',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/v146-tally.png'});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
