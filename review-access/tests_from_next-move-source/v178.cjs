const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const out={};const T=(ms=250)=>p.waitForTimeout(ms);
await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#toast{visibility:hidden!important}';document.head.appendChild(s);}));
await p.goto('http://localhost:8777/?qa');await T(600);
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove')||'{}');S.trk={on:true,use:{meds:true},custom:[],log:[],ans:[]};localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa');await T(700);await p.click('.tabs button[data-view="health"]');await T(400);
out.hubRow=await p.$eval('[data-go-meds]',e=>e.closest('.hb-row').innerText).catch(()=>null);
await p.click('[data-go-meds]');await T();
out.view=await p.evaluate(()=>document.body.dataset.view);
await p.screenshot({path:'/tmp/wq3/v178-empty.png'});
const add=async(n,ds,hw,w,ty,by,st)=>{await p.click('[data-mm="add"]');await T();await p.fill('#mm-n',n);await p.fill('#mm-ds',ds);await p.click(`[data-mm-hw="${hw}"]`);await T(150);if(w)await p.fill('#mm-w',w);if(ty){await p.click(`[data-mm-ty="${ty}"]`);await T(150);}if(by)await p.fill('#mm-by',by);if(st)await p.fill('#mm-st',st);await p.click('#mm-f [type=submit]');await T();};
await add('Pregabalin','75 mg','2d','nerve pain','rx','Dr. Lee, neurology','2025-03-10');
out.afterTypeKept=await p.evaluate(()=>window.__meds().text);
await add('Ibuprofen','400 mg','prn','pain','otc');
await add('Vitamin D3','2000 IU','1d','','sup');
await add('Natalizumab','300 mg IV','4wk','MS','rx','Dr. Lee');
// allergy
await p.fill('#mm-an','Penicillin');await p.fill('#mm-ar','hives');await p.click('#mm-af [type=submit]');await T();
// dose change: pregabalin 75 -> 150
const ids=await p.$$eval('[data-mm-ed]',L=>L.map(e=>[e.getAttribute('aria-label'),e.dataset.mmEd]));
const pid=ids.find(x=>/Pregabalin/.test(x[0]))[1];
await p.click(`[data-mm-ed="${pid}"]`);await T();await p.fill('#mm-ds','150 mg');await p.click('[data-mm-ty="rx"]');await T();await p.click('[data-mm-ty="rx"]');await T();
out.chgBox=await p.$eval('.mm-chg',e=>e.innerText).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/v178-edit.png'});
await p.click('#mm-f [type=submit]');await T();
// typo fix: vitamin d dose, mark typo
const vid=ids.find(x=>/Vitamin/.test(x[0]))[1];
await p.click(`[data-mm-ed="${vid}"]`);await T();await p.fill('#mm-ds','2,000 IU');await p.click('[data-mm-hw="1d"]');await T();await p.click('[data-mm-real="0"]');await T();await p.click('#mm-f [type=submit]');await T();
// add + stop gabapentin
await add('Gabapentin','300 mg','3d','nerve pain','rx');
const gid=(await p.$$eval('[data-mm-ed]',L=>L.map(e=>[e.getAttribute('aria-label'),e.dataset.mmEd]))).find(x=>/Gabapentin/.test(x[0]))[1];
await p.click(`[data-mm-ed="${gid}"]`);await T();await p.click('[data-mm="stop"]');await T();await p.fill('#mm-sw','too sleepy');await p.click('[data-mm="stopok"]');await T();
await p.fill('#mm-ph','Main St Pharmacy, 555-0100');await p.dispatchEvent('#mm-ph','change');await T();
out.qa=await p.evaluate(()=>window.__meds());
await p.screenshot({path:'/tmp/wq3/v178-list.png'});
await p.click('[data-mm="card"]');await T();
await p.screenshot({path:'/tmp/wq3/v178-card.png'});
out.card=await p.$eval('.mm-card',e=>e.innerText);
await p.click('[data-mm="done"]');await T();
// back button from edit returns to list, not out
await p.click('[data-mm="add"]');await T();await p.goBack();await T(400);out.backFromEdit=await p.evaluate(()=>[document.body.dataset.view,!!document.querySelector('#mm-f')]);
// tracker pop chips
await p.goto('http://localhost:8777/?qa');await T(900);
await p.evaluate(()=>{const b=document.querySelector('[data-trk="meds"]');b&&b.click();});await T(300);
out.trkChips=await p.$$eval('.trk-pop [data-tmi]',L=>L.map(e=>e.textContent)).catch(()=>[]);
if(out.trkChips.length){await p.click('.trk-pop [data-tmi]:last-child');await T(150);await p.screenshot({path:'/tmp/wq3/v178-trk.png'});const ib=await p.$$('.trk-pop [data-tmi]');for(const e of ib){if(/Ibuprofen/.test(await e.textContent()))await e.click();}await T(150);}
out.trkLog=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).trk.log.slice(-1)[0]);
// doctor summary: off by default, on when checked
await p.goto('http://localhost:8777/?qa#hx');await T(800);
out.sumOff=/My medicines/.test(await p.$eval('#hx-sum',e=>e.textContent));
await p.click('[data-mm-doc]');await T(200);
out.sumOn=await p.$eval('#hx-sum',e=>e.textContent.split('\n').slice(0,16).join('\n'));
// sharing: meds never in share payload. Check share.js has no S.meds reference
console.log(JSON.stringify(out,null,1));console.log('ERRS',JSON.stringify(errs));await b.close();})();
