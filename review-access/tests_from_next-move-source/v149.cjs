const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=250)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:24,best:24,gold:5000,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,mat:{gl:13,sc:0,em:0,gm:0,tf:0}});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
await p.evaluate(()=>document.querySelector('[data-cr="shop"]').click());await W(400);
await p.click('[data-pk="trd"]');await W(200);await p.click('[data-pk="trd"]');await W(200);
o.mat=await p.evaluate(()=>window.__bwm.CR.st().mat);o.dis=await p.$eval('[data-pk="trd"]',e=>e.disabled);
await p.evaluate(()=>document.querySelector('[data-pk="trd"]').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/wq3/v149.png'});
await p.evaluate(()=>window.__bwm.CR.closeAll());
// merchant forge view
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.mat.gl=12;r.pk={t:'shop',v:'forge'};window.__bwm.CR.PK.render();});await W(300);
await p.click('#cr-ev [data-pk="trd"]');await W(200);o.mat2=await p.evaluate(()=>window.__bwm.CR.st().mat);o.cardStill=await p.$eval('#cr-ev h3',e=>e.textContent);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
