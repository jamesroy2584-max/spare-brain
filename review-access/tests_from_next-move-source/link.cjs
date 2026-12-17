const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};let n=0;
const setS=async(f)=>{await p.evaluate(f);};
const sit=async(sr)=>{await p.evaluate((sr)=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.sitrep={time:30,fuel:2,loc:'home',body:1,head:[],fire:'none',at:Date.now(),...sr};localStorage[k]=JSON.stringify(S);},sr);await p.goto('http://localhost:8777/?r='+(n++));await p.waitForTimeout(500);};
const st=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));return JSON.parse(localStorage[k]);});
await p.goto('http://localhost:8777/#move');await p.waitForTimeout(500);await p.click('[data-fxfav="smarch"]');await p.click('[data-fxfav="smarch"]');
await sit({});r.sug1=await p.innerText('.fx-sug h2');
await p.click('.fx-sug [data-fitplan]');await p.waitForTimeout(300);r.view=await p.evaluate(()=>document.body.dataset.view);
await p.click('[data-ptrack="seat"]');await p.click('[data-fxlist="plan"]');await p.waitForTimeout(200);
let S=await st();r.task=S.tasks.filter(t=>t.fit==='plan').map(t=>t.title+'|'+t.rep);
r.calShown=await p.$('.fx-cal')!==null;
// back to brief -> suggestion shows plan session
await sit({});r.sug2=await p.innerText('.fx-sug p');
await p.click('.fx-sug [data-fitplan]');await p.waitForTimeout(300);
const ids=await p.$$eval('[data-pchk]',a=>a.map(x=>x.dataset.pchk));for(const id of ids)await p.click(`[data-pchk="${id}"]`);
await p.click('#fx-pfin');await p.waitForTimeout(200);r.toast=await p.innerText('#toast');
S=await st();r.n=S.fit.prog.n;const t=S.tasks.find(t=>t.fit==='plan');r.lastDone=!!t.lastDone;r.cal=await p.$$eval('.fx-calg i.plan',a=>a.length);
await p.screenshot({path:'/tmp/wq3/link_cal.png',fullPage:true});
// make task due again, mark done from list -> plan advances
await setS(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);const t=S.tasks.find(t=>t.fit==='plan');t.lastDone=0;t.due=new Date().toLocaleDateString('en-CA');localStorage[k]=JSON.stringify(S);});
await p.goto('http://localhost:8777/?x='+(n++));await p.waitForTimeout(400);await p.click('[data-view="list"]');await p.waitForTimeout(300);
const tid=(await st()).tasks.find(t=>t.fit==='plan').id;
await p.click(`[data-done="${tid}"]`);await p.waitForTimeout(300);
S=await st();r.n2=S.fit.prog.n;
// Start on linked task opens exercise
await setS(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);const t=S.tasks.find(t=>t.fit==='plan');t.lastDone=0;t.due=new Date().toLocaleDateString('en-CA');t.imp=3;localStorage[k]=JSON.stringify(S);});
await sit({});const sb=await p.$(`.next [data-act="start"][data-id="${tid}"]`);r.startBtn=!!sb;if(sb){await sb.click();await p.waitForTimeout(300);r.startView=await p.evaluate(()=>document.body.dataset.view);}
// exercise add to list + finish
await p.goto('http://localhost:8777/?y='+(n++)+'#move');await p.waitForTimeout(400);await p.click('[data-fx="sroll"]');await p.click('[data-fxlist="ex:sroll"]');
await p.fill('#fx-sets','1');await p.dispatchEvent('#fx-sets','change');await p.waitForTimeout(100);await p.click('[data-fxpace="0"]');await p.click('#fx-go');await p.click('#fx-tap');await p.click('#fx-end');await p.waitForTimeout(200);
S=await st();r.exTask=S.tasks.find(t=>t.fit==='ex:sroll');r.exDone=!!(r.exTask&&r.exTask.done);r.exToast=await p.innerText('#toast');
// guides
await p.click('[data-view="guides"]');await p.fill('#g-q','stretch');await p.waitForTimeout(300);r.gcard=await p.$('.fx-gcard')!==null;
await p.goto('http://localhost:8777/?z='+(n++));await p.waitForTimeout(300);
await p.click('[data-view="guides"]');await p.fill('#g-q','fatigue');await p.waitForTimeout(300);await p.click('[data-guide="fatigue"], .gtile >> nth=0');await p.waitForTimeout(300);
const gb=await p.$('[data-fit="seat"]');r.gbtn=!!gb;if(gb){await gb.click();await p.waitForTimeout(300);r.gcat=await p.$eval('[data-fxcat][aria-checked="true"]',e=>e.textContent);}
// waiting room
await sit({loc:'waiting'});r.wait=await p.innerText('.fx-sug h2');await p.click('.fx-sug [data-fitex]');await p.waitForTimeout(300);r.waitEx=await p.innerText('.fx-ex h1').catch(()=>null);
// anxious -> bubble wrap
await sit({head:['anxious']});await p.click('[data-clk="wrap"]');await p.waitForTimeout(300);r.wrap=await p.$eval('#bw-stage',e=>!e.hidden);
await p.keyboard.press('Escape');
// bad day
await sit({body:3});r.bad=await p.innerText('.fx-sug h2');
await p.screenshot({path:'/tmp/wq3/link_bad.png'});
console.log(JSON.stringify(r,null,1),errs);
const ok=r.sug1.includes('move')&&r.view==='fit'&&r.task.length===1&&/week 1, session 1/i.test(r.sug2)&&r.toast.includes('list too')&&r.n===1&&r.lastDone&&r.cal===1&&r.n2===2&&r.startView==='fit'&&r.exDone&&r.gcard&&r.gbtn&&r.gcat.includes('Seated')&&r.wait==='While you wait'&&r.waitEx&&r.wrap&&r.bad==='Bad body day'&&!errs.length;
console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
