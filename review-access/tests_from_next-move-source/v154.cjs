const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:30,best:30,top:30,pr:6,gold:0,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,difSeen:false,dif:undefined});delete S.clk.rpg.dif;S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1200);
o.say=await p.$eval('#bw-say',e=>e.textContent);
o.hp=await p.evaluate(()=>{const C=window.__bwm.CR,r=C.st(),out={};for(const d of [0,1,2]){r.dif=d;out[d]=C._hp('grum');}delete r.dif;return out;});
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await W(400);
o.chips=await p.$$eval('[data-cr^="dif"]',L=>L.map(e=>e.textContent+':'+e.getAttribute('aria-checked')));
await p.evaluate(()=>document.querySelector('[data-cr="dif2"]').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/wq3/v154.png'});
await p.click('[data-cr="dif2"]');await W(300);o.dif=await p.evaluate(()=>window.__bwm.CR.st().dif);o.note=await p.$eval('[data-cr="dif2"]',e=>e.closest('.chips').nextElementSibling.textContent);
await p.click('[data-cr="dif1"]');await W(300);
await p.evaluate(()=>window.__bwm.CR.closeAll());await W(300);
for(let i=0;i<60;i++){await p.evaluate(()=>{const f=document.querySelector('#bw-grid .bw-b.gob')||document.querySelector('#bw-grid .bw-b:not(.pp)');if(f)f.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));});await W(40);}
o.tl=await p.evaluate(()=>window.__bwm.CR.st().tl);
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await W(400);o.tally=await p.$eval('.cr-tl:not(.cr-gsv) .cr-tlt',e=>e.value.slice(0,170));
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
