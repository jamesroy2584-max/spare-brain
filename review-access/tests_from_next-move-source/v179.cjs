const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const out={};const T=(ms=250)=>p.waitForTimeout(ms);
await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#toast{visibility:hidden!important}';document.head.appendChild(s);}));
await p.goto('http://localhost:8777/?qa');await T(600);
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove')||'{}');const d=(n)=>{const x=new Date();x.setDate(x.getDate()-n);return x.toLocaleDateString('en-CA');};const at=(n)=>Date.now()-n*864e5;const log=[];
 for(let i=1;i<=16;i++)log.push({k:'off',at:at(i*1.8|0),d:d(i*1.8|0),a:{},s:['head'],sev:1});
 for(let i=1;i<=3;i++)log.push({k:'off',at:at(i)+1,d:d(i),a:{},s:['fever','aches'],sev:2});
 log.sort((a,b)=>a.at-b.at);
 S.trk={on:true,use:{off:true,meds:true},custom:[],log,ans:[]};localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa');await T(700);
out.qbtn=await p.$eval('[data-trk="off"]',e=>e.innerText).catch(()=>null);
await p.click('[data-trk="off"]');await T();
out.chips=await p.$$eval('.trk-pop [data-toff]',L=>L.length);
await p.click('.trk-pop [data-toff="fever"]');await T(120);await p.click('.trk-pop [data-toff="nausea"]');await T(120);
out.flag1=await p.$eval('.trk-flag',e=>e.innerText);
await p.click('.trk-pop [data-tsev="3"]');await T(150);
out.flag2=await p.$eval('.trk-flag',e=>e.innerText);
await p.screenshot({path:'/tmp/wq3/v179-pop.png'});
out.popBox=await p.$eval('.trk-pop',e=>{const r=e.getBoundingClientRect();return [r.top|0,r.bottom|0,e.scrollHeight,e.clientHeight];});
await p.click('.trk-pop [data-tsev="3"]');await T(100);await p.click('.trk-pop [data-tsev="2"]');await T(100);
await p.click('.trk-pop [data-tp="ok"]');await T();
out.last=await p.evaluate(()=>{const L=window.__aid.S().trk.log;return L[L.length-1];});
// auto from check-in: merges into today's entry
await p.evaluate(()=>window.__fin({time:30,fuel:1,body:2,sym:['sick','dizzy'],loc:'home'}));await T(400);
out.afterSR=await p.evaluate(()=>{const L=window.__aid.S().trk.log.filter(e=>e.k==='off'&&e.d===new Date().toLocaleDateString('en-CA'));return L.map(e=>[e.s,e.sev,e.auto||'']);});
// Trackers screen
await p.goto('http://localhost:8777/?qa#trackers');await T(700);
if(!(await p.$('.trk-worth'))){await p.click('.tabs button[data-view="health"]');await T(300);await p.click('[data-go-trk]');await T(400);}
out.pat=await p.$$eval('.hx-pat li',L=>L.map(e=>e.innerText));
out.recent=await p.$$eval('.trk-recent li',L=>L.slice(0,2).map(e=>e.innerText));
const w=await p.$('.trk-worth');if(w){await w.scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,-200));await T(200);await p.screenshot({path:'/tmp/wq3/v179-pat.png'});}
// doctor summary
await p.goto('http://localhost:8777/?qa#hx');await T(800);out.sum=await p.$eval('#hx-sum',e=>e.textContent.split('\n').filter(l=>/Felt off|Noted:/.test(l)));
console.log(JSON.stringify(out,null,1));console.log('ERRS',JSON.stringify(errs));await b.close();})();
