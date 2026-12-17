const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const out={};const T=(ms=250)=>p.waitForTimeout(ms);
await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#toast{visibility:hidden!important}';document.head.appendChild(s);}));
await p.goto('http://localhost:8777/?qa');await T(600);
// empty first: hub row + turn on
await p.click('.tabs button[data-view="health"]');await T(400);
out.row0=await p.$eval('[data-go-per]',e=>e.closest('.hb-row').innerText);
await p.click('[data-go-per]');await T();
out.offView=await p.$eval('main',e=>e.innerText.slice(0,300)).catch(()=>null);
await p.click('[data-pe="on"]');await T();
// seed history
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove')||'{}');const d=(n)=>{const x=new Date();x.setDate(x.getDate()-n);return x.toLocaleDateString('en-CA');};const D={};
 const per=(start,len,heavy)=>{for(let i=0;i<len;i++)D[d(start-i)]={f:i===0?3:i<3?(heavy?4:3):i<len-1?2:1,s:i<2?['cramps','tired']:[]};};
 per(70,5);per(42,9,true);per(12,5); D[d(25)]={f:1}; D[d(41)].s=['soak','cramps'];
 S.per={on:true,d:D};localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa#period');await T(700);
out.view=await p.evaluate(()=>document.body.dataset.view);
out.qa=await p.evaluate(()=>{const q=window.__per();return {Ps:q.st.Ps,ac:q.st.ac,day:q.st.day,next:q.st.next,flags:q.flags};});
out.sum=await p.$eval('.pe-sum',e=>e.innerText);
await p.screenshot({path:'/tmp/wq3/v180-top.png'});
// log today: light, then heavy -> safety line
await p.click('[data-pe-f="2"]');await T();await p.click('[data-pe-s="cramps"]');await T();
out.today=await p.evaluate(()=>window.__aid.S().per.d[new Date().toLocaleDateString('en-CA')]);
await p.click('[data-pe-f="4"]');await T();
out.safe=await p.$eval('.pe-safe',e=>e.innerText).catch(()=>null);
await p.click('[data-pe-f="4"]');await T();await p.click('[data-pe-s="cramps"]');await T();
out.cleared=await p.evaluate(()=>window.__aid.S().per.d[new Date().toLocaleDateString('en-CA')]||null);
// tap a calendar day
const days=await p.$$eval('[data-pe-day]:not([disabled])',L=>L.map(e=>e.dataset.peDay));
await p.click(`[data-pe-day="${days[days.length-3]}"]`);await T(400);
out.selH=await p.$eval('.pe-log h2',e=>e.innerText);
await p.click('[data-pe="today"]');await T();
const cal=await p.$('.pe-cal');await cal.scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,-120));await T(200);
await p.screenshot({path:'/tmp/wq3/v180-cal.png'});
await p.evaluate(()=>scrollTo(0,document.body.scrollHeight));await T(200);await p.screenshot({path:'/tmp/wq3/v180-bot.png'});
// light theme
await p.evaluate(()=>document.documentElement.setAttribute('data-theme','light'));await T(200);
await p.screenshot({path:'/tmp/wq3/v180-light.png'});
await p.evaluate(()=>document.documentElement.removeAttribute('data-theme'));
// doctor summary
await p.goto('http://localhost:8777/?qa#hx');await T(800);
out.sumOff=/Period log/.test(await p.$eval('#hx-sum',e=>e.textContent));
await p.click('[data-pe-doc]');await T(200);
out.sumOn=await p.$eval('#hx-sum',e=>e.textContent.split('\n').filter((l,i,A)=>{const j=A.findIndex(x=>/Period log/.test(x));return j>=0&&i>=j&&i<j+10;}));
out.ver=await p.evaluate(()=>window.__aid.ver());
console.log(JSON.stringify(out,null,1));console.log('ERRS',JSON.stringify(errs));await b.close();})();
