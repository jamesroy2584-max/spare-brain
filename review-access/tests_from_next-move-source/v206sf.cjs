const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const W=(t=350)=>p.waitForTimeout(t);const S=(n,f)=>p.screenshot({path:'/tmp/wq6/'+n+'.png',fullPage:!!f});
const run=async(sym,dur,dir)=>{await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#sick');await W(1000);
 await p.click('[data-sf=next]');await W();for(const k of sym)await p.click(`[data-sfs=${k}]`);await W(100);return;};
await run(['nose','sneeze','throat','phlegm','fog','wiped']);await S('1what',true);
await p.click('[data-sf=next]');await W();await p.click('[data-sfdur=today]');await p.click('[data-sfdir=worse]');await p.click('[data-sf=next]');await W(500);
await S('2plan');r.h1=await p.$eval('h1',e=>e.textContent);r.tip=await p.evaluate(()=>{const t=document.querySelector('.sf-tip');return t?{open:t.open,txt:t.innerText.slice(0,40)}:null});await p.evaluate(()=>document.querySelector('.sf-tip')?.scrollIntoView({block:'start'}));await p.evaluate(()=>window.scrollBy(0,-70));await S('2tip');
await p.evaluate(()=>document.querySelector('.pf-why')?.setAttribute('open',''));await S('2plan_full',true);
await p.click('[data-sf=save]');await W(400);
// close call
await run(['nose','sneeze','itcheye','wiped']);await p.click('[data-sf=next]');await W();await p.click('[data-sfdur=today]');await p.click('[data-sf=next]');await W(500);
r.h1close=await p.$eval('h1',e=>e.textContent);r.closeBox=await p.evaluate(()=>document.querySelector('.sf-close')?.innerText);await S('3close');
await p.click('.sf-close [data-sfk]');await W(400);r.h1alt=await p.$eval('h1',e=>e.textContent);
// classic allergy still allergy
await run(['nose','sneeze','itcheye']);await p.click('[data-sf=next]');await W();await p.click('[data-sfdur="1w"]');await p.click('[data-sfdir=same]');await p.click('[data-sf=next]');await W(500);r.h1allergy=await p.$eval('h1',e=>e.textContent);
// worse follow-up: age the saved Risa entry by 2 hours
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa');await W(900);
r.aged=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));const L=(s.sf||[]).filter(e=>!e.flag);const e=L[0];if(!e)return 'none';delete e.res;e.at=Date.now()-2*36e5;s.sf=[e];localStorage.setItem('nextmove',JSON.stringify(s));return e.k;});
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa');await W(1200);
const wb=await p.$('[data-sfu=worse]');r.fu=!!wb;if(wb){await wb.click();await W(400);const c=await p.$('.pf-fu');await c.scrollIntoViewIfNeeded();await W(200);await c.screenshot({path:'/tmp/wq6/4worse.png'});
 await p.click('[data-sfre]');await W(600);r.reSafe=await p.evaluate(()=>!!document.querySelector('[data-sff]'));await p.click('[data-sf=next]');await W(400);
 r.prefill=await p.evaluate(()=>[...document.querySelectorAll('[data-sfs][aria-checked=true]')].map(x=>x.dataset.sfs));await S('5rerun');}
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
