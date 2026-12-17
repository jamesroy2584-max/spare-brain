// v199: caffeine and stimulants vs sleep
const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};const shot=async(n)=>{await p.screenshot({path:'/tmp/v195/st_'+n+'.png'});};
const home=async()=>{await p.goto('http://localhost:8777/?qa');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});};
await home();
await p.click('.tabs [data-view="health"]');await w();
r.row=await p.locator('.hb-row:has([data-stim])').innerText();
await p.click('.hb-rec [data-stim]');await w();r.h1=await p.locator('.st h1').innerText();
r.gen=await p.locator('[data-stmed]').allInnerTexts();await shot('empty');
// add coffee, edit mg, 1 hr ago
await p.click('[data-stadd="c12"]');await w();await p.fill('#st-mg','180');await p.click('[data-stwhen="1"]');await w(150);r.mgKept=await p.inputValue('#st-mg');await shot('pend');
await p.click('[data-stok]');await w();r.chipMg=await p.locator('[data-stadd="c12"]').innerText();
// other med with name
await p.click('[data-stmed="o"]');await w();await p.click('[data-stok]');await w(200);r.needName=await p.locator('#st-nm').count();
await p.fill('#st-nm','Solriamfetol');await p.click('[data-stwhen="pick"]');await w(150);await p.fill('#st-t','07:15');await p.click('[data-stok]');await w();
r.log=await p.locator('.fd-log li').allInnerTexts();r.today=await p.locator('.st-today').innerText();
await p.locator('[data-stdel]').first().click();await w();r.logN=await p.locator('.fd-log li').count();
// seed 14 days: late coffee -> rough next night; early coffee -> good night; modafinil daily 7:30
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));const iso=(n,h=12,m=0)=>{const x=new Date();x.setDate(x.getDate()-n);x.setHours(h,m,0,0);return x};
S.meds={list:[{n:'Modafinil',ds:'200 mg',hw:'1d'}],allg:[]};S.stim={L:[],mg:{}};S.trk=S.trk||{};S.trk.log=S.trk.log||[];S.hx=S.hx||[];
for(let n=14;n>=1;n--){const late=n%2===0,d=iso(n).toLocaleDateString('en-CA');const ct=iso(n,late?18:8,30).getTime();S.stim.L.push({at:iso(n,7,30).getTime(),d,k:'med',name:'Modafinil',med:1});S.stim.L.push({at:ct,d,k:'c12',name:'Coffee, 12 oz',mg:late?250:150});
const nx=iso(n-1,8,0);S.trk.log.push({k:'sleep',d:nx.toLocaleDateString('en-CA'),at:nx.getTime(),v:late?2:4});}
localStorage.setItem('nextmove',JSON.stringify(S));});
await home();await p.click('.tabs [data-view="health"]');await w();r.row2=await p.locator('.hb-row:has([data-stim])').innerText();
await p.click('.hb-rec [data-stim]');await w();r.meds=await p.locator('[data-stmed]').allInnerTexts();
r.links=await p.locator('.st-links').innerText();r.f=await p.locator('.st-f').count();await shot('home');
await p.locator('.st-links').scrollIntoViewIfNeeded();await shot('links');await p.locator('.st-std').scrollIntoViewIfNeeded();await shot('std');
r.src=await p.locator('.st-std a[target=_blank]').count();
r.qa=await p.evaluate(()=>{const q=window.__stim;return {cut:q.cutoff(),bed:q.bedMin(),dayOf1am:q.dayOf(new Date(2026,11,9,1,0).getTime())}});
// bedtime override shifts cutoff
await p.fill('#st-bed','21:00');await p.locator('#st-bed').dispatchEvent('change');await w();r.bedTxt=await p.locator('.st-bed p').innerText();
await p.fill('#st-bed','');await p.locator('#st-bed').dispatchEvent('change');await w();
// day nav back, past-day only pick time
await p.click('[data-stday="-1"]');await w();await p.click('[data-stadd="bt"]');await w();r.pastWhen=await p.locator('[data-stwhen]').allInnerTexts();await p.click('[data-stcancel]');await w();
// back to health
await p.click('[data-stback]');await w();r.back=await p.locator('h1').first().innerText();
// history + doctor lines
r.hx=await p.evaluate(()=>{return null});
await p.goto('http://localhost:8777/?qa');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="health"]');await w();const hb=p.locator('.hb-rec [data-hx], [data-go-hx]').first();if(await hb.count()){await hb.click();await w();}
r.hxSec=await p.locator('.st-hx').innerText().catch(()=>'MISSING');await p.locator('.st-hx').scrollIntoViewIfNeeded().catch(()=>{});await shot('hx');
r.sum=(await p.locator('#hx-sum').innerText().catch(()=>'')).split('\n').filter(l=>/Caffeine|Stimulant|link/.test(l));
await p.locator('.st-hx [data-stim]').click().catch(()=>{});await w();r.fromHx=await p.locator('[data-stback]').innerText().catch(()=>'');
// night note
await p.click('[data-stback]');await w();
await p.click('.tabs [data-view="health"]');await w();await p.locator('[data-go-night-rec]').first().click().catch(e=>r.nerr=String(e).slice(0,80));await w();
r.nn=await p.locator('.st-nn').innerText().catch(()=>'MISSING');await p.locator('.st-nn').scrollIntoViewIfNeeded().catch(()=>{});await shot('night');
console.log(JSON.stringify(r,null,1));console.log('errs',JSON.stringify(errs));await b.close();})();
