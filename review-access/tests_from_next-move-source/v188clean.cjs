const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#routines');await p.waitForTimeout(700);await p.click('#hc-wrap [data-hc="ok"]').catch(()=>{});
const r={};r.view=await p.evaluate(()=>document.body.dataset.view);
r.foldClosed=await p.evaluate(()=>!document.querySelector('.rt-clean').open);
await p.click('.rt-clean > summary');await p.waitForTimeout(150);
for(const g of ['cw','cm','cs','cy']){await p.click(`[data-rt-all="${g}"]`);await p.waitForTimeout(150);}
const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')));
const T=st.tasks.filter(t=>t.rt&&/^c(mon|tue|wed|thu|fri|sat|fridge|pantry|filter|smoke|touch|closet|oven|fans|win|porch|decor|y\d+)$/.test(t.rt));
r.n=T.length;r.sample=T.filter(t=>['cmon','cfridge','coven','cwin','cy1','cy12','cy6'].includes(t.rt)).map(t=>[t.rt,t.rep,t.due,t.dow||'']);
r.open=await p.evaluate(()=>document.querySelector('.rt-clean').open);
r.metas=await p.$$eval('.rt-clean .rt-e .muted',e=>e.slice(0,1).concat(e.slice(6,7),e.slice(17,18)).map(x=>x.innerText));
await p.evaluate(()=>document.querySelector('.rt-clean').scrollIntoView());await p.screenshot({path:'/tmp/wq3/clean1.png'});
// edit a monthly
await p.click('[data-rt-ed="cfridge"]');await p.waitForTimeout(200);r.hasDate=!!await p.$('#rte-due');r.noChips=!await p.$('#rte-d');
await p.screenshot({path:'/tmp/wq3/clean_ed.png'});
await p.fill('#rte-due','2026-12-20');await p.click('#rte-form button[type=submit]');await p.waitForTimeout(200);
r.fridgeDue=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).tasks.find(t=>t.rt==='cfridge').due);
// rollover: set monthly overdue, reload
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));s.tasks.find(t=>t.rt==='cpantry').due='2026-11-20';localStorage.setItem('nextmove',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(700);r.v2=await p.evaluate(()=>document.body.dataset.view);await p.click("#hc-wrap [data-hc=ok]").catch(()=>{});if(!await p.$(".rt-clean"))await p.evaluate(()=>document.querySelector("[data-go-rt]")?.click());await p.waitForTimeout(300);
r.pantryAfter=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).tasks.find(t=>t.rt==='cpantry').due);
// complete a 6-month one through app complete
r.allOffBtn=await p.innerText('[data-rt-all="cy"]');
await p.click('[data-rt-all="cy"]');await p.waitForTimeout(150);
r.afterOff=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).tasks.filter(t=>/^cy\d/.test(t.rt||'')).length);
r.errs=errs;console.log(JSON.stringify(r,null,1));await b.close();})();
