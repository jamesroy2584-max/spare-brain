const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.setDefaultTimeout(4000);const hc=()=>p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
const S=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')));
await p.goto('http://localhost:8777/#routines');await p.waitForTimeout(700);await hc();
const c=await p.$('[data-rt-on="dishes"]');await c.evaluate(e=>{e.checked=true;e.dispatchEvent(new Event('change'))});await p.waitForTimeout(200);
// make it a plain task too: copy as non-routine
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));const t=s.tasks.find(t=>t.rt==='dishes');t.due=new Date().toLocaleDateString('en-CA');const u=JSON.parse(JSON.stringify(t));u.id='plain1';delete u.rt;delete u.rep;u.title='Call the pharmacy';u.imp=3;s.tasks.push(u);localStorage.setItem('nextmove',JSON.stringify(s));location.hash='';});
await p.reload();await p.waitForTimeout(700);await hc();
const r={};
const run=async(label)=>{r['v_'+label]=await p.evaluate(()=>document.body.dataset.view+' '+[...document.querySelectorAll('main button')].slice(0,12).map(b=>b.id||b.dataset.act||b.innerText.slice(0,15)).join('|'));if(await p.$('#sr-new'))await p.click('#sr-new');for(let i=0;i<4;i++){await p.click('#sr-skip').catch(()=>{});await p.waitForTimeout(80);}await p.click('#sr-finish').catch(()=>{});await p.waitForTimeout(500);
 const sb=await p.$('[data-act="snooze"]');if(!sb){r[label]='no card';return;}if(!await p.$('[data-sn="rest"]:visible'))await sb.click();await p.waitForTimeout(200);
 const nb=await p.$('[data-sn="rest"]');const id=await nb.getAttribute('data-id');
 if(label==='first'){await p.evaluate(()=>document.querySelector('.card')?.scrollIntoView());await p.screenshot({path:'/tmp/wq3/v188_pick.png'});}
 await nb.click();await p.waitForTimeout(300);const t=(await S()).tasks.find(t=>t.id===id);
 r[label]={id,rt:t.rt||null,due:t.due,snoozeH:t.snooze?Math.round((t.snooze-Date.now())/36e5):null,rest:(t.log||[]).filter(l=>l.a==='rest').length,toast:await p.evaluate(()=>document.querySelector('#toast')?.innerText||'')};};
try{await run('first');await run('second');}catch(e){r.err=e.message.slice(0,200);}
// guide page: open cleansmall via data-guide on brief (inject) then press Turn on Small place
await p.evaluate(()=>{const b=document.createElement('button');b.setAttribute('data-guide','cleansmall');b.id='tg';document.querySelector('main').prepend(b);});
r.g=await p.evaluate(()=>!!window.GUIDES.find(g=>g.id==='cleansmall'));
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close();})();
