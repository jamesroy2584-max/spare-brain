const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{const R=Date;const fake=new R(2026,11,2,3,16).getTime();const off=fake-R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(R.now()+off);}static now(){return R.now()+off;}}window.Date=D;});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{localStorage.nextmove=JSON.stringify({tasks:[],trk:{on:true,use:{sleep:true,bed:true,up:true}}});});
await p.goto('http://localhost:8777/?qa');await W(900);
o.strip=await p.$eval('.nt-strip',e=>e.innerText).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/nt_strip.png'});
await p.click('[data-go-night]');await W();
o.h1=await p.$eval('.nt h1',e=>e.textContent);o.n=await p.evaluate(()=>JSON.parse(localStorage.nextmove).nt.L.length);
await p.click('[data-nt-why="pain"]');await W();await p.click('[data-nt-why="brain"]');await W();
o.tips=await p.$$eval('.nt-tip h3',e=>e.map(x=>x.textContent));
await p.fill('#nt-pk','call the pharmacy');await p.click('#nt-park button');await W();
o.task=await p.evaluate(()=>JSON.parse(localStorage.nextmove).tasks.map(t=>t.title+'|'+t.due));
await p.screenshot({path:'/tmp/wq3/nt_view.png',fullPage:true});
await p.click('[data-nt="up"]');await W();
await p.click('[data-nt="bed"]');await W();
o.after=await p.evaluate(()=>{const e=JSON.parse(localStorage.nextmove).nt.L[0];return {n:e.n,why:e.why,up:e.up,bed:!!e.bed};});
o.view=await p.evaluate(()=>document.body.dataset.view);
// tap again -> second wake-up
await p.click('[data-go-night]');await W();o.n2=await p.evaluate(()=>JSON.parse(localStorage.nextmove).nt.L.length);o.sub=await p.$eval('.nt-sub',e=>e.textContent);
o.line=await p.evaluate(()=>window.__nt.line(14));
await p.click('[data-nt="bed"]');await W();
// sleep tracker pop pre-fill
await p.click('[data-trk="sleep"]').catch(e=>o.trkErr=e.message.slice(0,80));await W();
o.pop=await p.$eval('.trk-pop',e=>e.innerText).catch(()=>null);
o.wakeYes=await p.$$eval('.trk-pop [data-v="1"]',e=>e.map(x=>x.dataset.yn+':'+x.getAttribute('aria-pressed'))).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/nt_pop.png'});
// health row + record
await p.evaluate(()=>document.querySelector('.tabs [data-view="health"]').click());await W();
o.row=await p.$eval('[data-go-night-rec]',e=>e.closest('.hb-row').innerText).catch(()=>null);
await p.click('[data-go-night-rec]');await W();o.rec=await p.$eval('#main',e=>e.innerText.slice(0,400));
await p.screenshot({path:'/tmp/wq3/nt_rec.png',fullPage:true});
// hash
await p.goto('http://localhost:8777/?qa#cantsleep');await W(800);o.hash=await p.evaluate(()=>document.body.dataset.view);
o.errs=errs;console.log(JSON.stringify(o,null,1));await b.close();})();
