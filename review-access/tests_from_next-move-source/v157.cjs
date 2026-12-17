const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=400)=>p.waitForTimeout(t);
const tab=async v=>{await p.evaluate(v=>document.querySelector(`.tabs [data-view="${v}"]`).click(),v);await W(600);};
await p.goto('http://localhost:8777/?qa');await W(1200);
await tab('fit');o.fit0={h:await p.evaluate(()=>document.documentElement.scrollHeight),tm:await p.$eval('.fx-tm',e=>e.textContent.trim().slice(0,60)),open:await p.$eval('#fx-all',e=>e.open)};
await p.screenshot({path:'/tmp/wq3/v157a.png'});
// starter plans link opens fold
await p.evaluate(()=>{const b=document.createElement('button');b.dataset.fitplan='';document.querySelector('#main').append(b);});
await p.evaluate(()=>window.__nmBind&&0);
// seed: today's check-in low energy + 4 weeks of history
await p.goto('http://localhost:8777/manifest.webmanifest');
await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove||'{}');const iso=n=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-n);return d.toLocaleDateString('en-CA');};
 S.lastSitrep={at:Date.now(),time:30,fuel:1,body:2,loc:'home',fire:'none',head:[]};S.sitrep=S.lastSitrep;S.started=true;
 S.hx=[];S.pc=[];S.fit=S.fit||{};S.fit.log=[];
 for(let i=1;i<27;i++){const d=iso(i),mv=i%2===0;S.hx.push({d,at:Date.now()-i*864e5,body:2,fuel:2});S.pc.push({d,p:mv?3:5,at:Date.now()-i*864e5});if(mv)S.fit.log.push({id:'x'+i,d,ex:'smarch',reps:10});}
 delete S.cnote;localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa');await W(1200);
o.note=await p.$eval('.cn-card',e=>e.textContent.trim().slice(0,140)).catch(()=>null);
await p.evaluate(()=>document.querySelector('.cn-card')?.scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/wq3/v157d.png'});
await p.evaluate(()=>document.querySelector('[data-cnote-ok]')?.click());await W(400);o.noteGone=!(await p.$('.cn-card'));
await tab('fit');o.fit1={tm:await p.$eval('.fx-tm',e=>e.textContent.trim().slice(0,90)),btns:await p.$$eval('.fx-tm button',L=>L.map(e=>e.textContent))};
await p.screenshot({path:'/tmp/wq3/v157b.png'});
await p.click('#fx-all > summary');await W(300);o.fitOpen=await p.$eval('#fx-all',e=>e.open);await p.click('[data-fxf="seat"]');await W(400);o.fitStillOpen=await p.$eval('#fx-all',e=>e.open);
await tab('health');o.health={h:await p.evaluate(()=>document.documentElement.scrollHeight),cards:await p.$$eval('#main .share-box h2',L=>L.map(e=>e.textContent)),picks:await p.$$eval('.g-sec.home > .hc-list .nd-t',L=>L.map(e=>e.textContent)),folds:await p.$$eval('.hc-fold',L=>L.map(e=>e.open))};
await p.screenshot({path:'/tmp/wq3/v157c.png'});
await p.click('#hf-home > summary');await W(300);o.hfOpen=await p.$eval('#hf-home',e=>e.open);
await p.click('[data-go-pain]');await W(500);o.painView=await p.evaluate(()=>document.body.dataset.view);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
