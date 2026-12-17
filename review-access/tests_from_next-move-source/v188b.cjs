const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')));const hc=()=>p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
const toRt=async()=>{await p.evaluate(()=>{location.hash='routines'});await p.reload();await p.waitForTimeout(700);await hc();await p.waitForTimeout(200);};
await p.goto('http://localhost:8777/#routines');await p.waitForTimeout(700);await hc();
const r={};
await p.click('.rt-clean > summary');await p.waitForTimeout(150);
for(const g of ['cw','cm','cs','cy']){await p.click(`[data-rt-all="${g}"]`);await p.waitForTimeout(120);}
const isC=t=>/^c(mon|tue|wed|thu|fri|sat|sm\d|fridge|pantry|filter|smoke|touch|closet|oven|fans|win|porch|decor|y\d+)$/.test(t.rt||'');
let st=await S();r.nAllOn=st.tasks.filter(isC).length;
// small place swap
await p.check('[data-rt-small]');await p.waitForTimeout(200);st=await S();
r.smallWeekly=st.tasks.filter(t=>/^c(mon|tue|wed|thu|fri|sat|sm\d)$/.test(t.rt||'')).map(t=>t.rt).sort();
await p.evaluate(()=>document.querySelector('.rt-small').scrollIntoView());await p.screenshot({path:'/tmp/wq3/v188_small.png'});
// Not today on a Today row: pick first routine row with a rest button
const first=await p.$('[data-rt-rest]');const id=await first.getAttribute('data-rt-rest');
const before=(await S()).tasks.find(t=>t.id===id);
await first.click();await p.waitForTimeout(250);
let t=(await S()).tasks.find(t=>t.id===id);r.rest={rt:t.rt,dueBefore:before.due,dueAfter:t.due,log:(t.log||[]).filter(l=>l.a==='rest').length,showsResting:!!await p.$(`[data-rt-unrest="${id}"]`)};
await p.click(`[data-rt-unrest="${id}"]`);await p.waitForTimeout(250);t=(await S()).tasks.find(t=>t.id===id);r.unrest={due:t.due,restLogs:(t.log||[]).filter(l=>l.a==='rest').length};
// Rough day (turn on meds + a home chore first)
for(const k of ['medsam','medspm','dishes']){const c=await p.$(`[data-rt-on="${k}"]`);if(c&&!await c.isChecked()){await c.evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'))});await p.waitForTimeout(150);}}
const medBefore=(await S()).tasks.filter(t=>/^meds/.test(t.rt||'')).map(t=>[t.rt,t.due,(t.log||[]).length]);r.medsOn=medBefore.length;
const rb=await p.$('[data-rt-rough]');r.roughBtn=!!rb;if(rb){await rb.click();await p.waitForTimeout(300);}
st=await S();r.roughSet=st.rt?.rough||st.routines?.rough||null;
r.medAfter=st.tasks.filter(t=>/^meds/.test(t.rt||'')).map(t=>[t.rt,t.due,(t.log||[]).length]);r.medSame=JSON.stringify(medBefore)===JSON.stringify(r.medAfter);
r.roughOn=!!await p.$('.rt-rough-on');r.restedRows=await p.$$eval('.rt-today li.rest',e=>e.length);
await p.evaluate(()=>{document.querySelectorAll('.toast,#toast').forEach(e=>e.remove());scrollTo(0,0)});await p.waitForTimeout(100);await p.screenshot({path:'/tmp/wq3/v188_rough.png'});
// Easier way in edit dialog
await p.click('[data-rt-ed="cfridge"]');await p.waitForTimeout(200);r.easy=!!await p.$('.rt-easy');
await p.screenshot({path:'/tmp/wq3/v188_ed.png'});await p.keyboard.press('Escape');await p.waitForTimeout(150);
// guides
r.guides={};for(const g of ['cleanlow','cleanbath','cleankitchen','cleansmall']){r.guides[g]=await p.evaluate(g=>{const x=GUIDES.find(z=>z.id===g);return x?[x.steps.length,x.callouts.length,x.sources.length]:null},g);}
r.imgs=await p.evaluate(async()=>{const o={};for(const g of ['cleanlow','cleanbath','cleankitchen','cleansmall']){o[g]=(await fetch('img/g-'+g+'.webp')).status}return o});
errs.length||console.error('ok so far');
console.log(JSON.stringify(r,null,1));console.log('errs',JSON.stringify(errs));await b.close();})();
