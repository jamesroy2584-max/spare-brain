const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const U='http://localhost:8777/';const r={};let n=0;
const edit=async(f,arg)=>{await p.goto(U+'manifest.webmanifest');await p.evaluate(f,arg);await p.goto(U+'?n='+(n++));await p.waitForTimeout(600);};
await p.goto(U);await p.waitForTimeout(500);r.fresh=await p.$('.gn-card')!==null;
// garden opened once, then 11h away
await p.goto(U+'?n='+(n++)+'#garden');await p.waitForTimeout(500);await p.click('#clk-close');await p.waitForTimeout(300);
r.afterVisit=await p.$('.gn-card')!==null;
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.v=0;S.t2.g.last=Date.now()-30*3.6e6;localStorage.nextmove=JSON.stringify(S);});r.neverUsed=await p.$('.gn-card')===null;
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.v=1;localStorage.nextmove=JSON.stringify(S);});
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.last=Date.now()-11*3.6e6;localStorage.nextmove=JSON.stringify(S);});
r.away=await p.$eval('.gn-card',e=>e.innerText).catch(()=>null);
await p.$eval('.gn-card',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/gn_sitrep.png'});
// Tend it opens garden; tend everything; card gone
await p.click('.gn-card [data-clk="garden"]');await p.waitForTimeout(500);r.open=await p.evaluate(()=>document.getElementById('clk').open);
let S=await p.evaluate(()=>JSON.parse(localStorage.nextmove));
const cb=await p.$eval('#g-cv',e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width]});
const drag=async(a,c)=>{await p.mouse.move(cb[0]+a[0]*cb[2],cb[1]+a[1]*cb[2]);await p.mouse.down();await p.mouse.move(cb[0]+c[0]*cb[2],cb[1]+c[1]*cb[2],{steps:8});await p.mouse.up();await p.waitForTimeout(40);};
for(const l of S.t2.g.lf)await drag([l.x-0.04,l.y],[l.x+0.04,l.y]);
for(const s of S.t2.g.st.filter(s=>s.m))await drag([s.x,s.y],[s.x+0.01,s.y]);
await p.click('#clk-close');await p.waitForTimeout(500);r.goneAfterTend=await p.$('.gn-card')===null;
// brief + skip
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.lf=[{x:.5,y:.6,a:1,c:0},{x:.4,y:.9,a:2,c:1}];S.sitrep={time:30,fuel:2,loc:'home',body:1,head:[],fire:'none',at:Date.now()};localStorage.nextmove=JSON.stringify(S);});
r.brief=await p.$eval('.gn-card',e=>e.innerText).catch(()=>null);
await p.$eval('.gn-card',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/gn_brief.png'});
await p.click('[data-gn-skip]');await p.waitForTimeout(200);r.skipped=await p.$('.gn-card')===null;
await p.goto(U+'?n='+(n++));await p.waitForTimeout(500);r.staySkipped=await p.$('.gn-card')===null;
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.gn='2000-01-01';localStorage.nextmove=JSON.stringify(S);});r.tomorrow=await p.$('.gn-card')!==null;
// trapped hides
await edit(()=>{const S=JSON.parse(localStorage.nextmove);S.sitrep.loc='trapped';localStorage.nextmove=JSON.stringify(S);});r.trapped=await p.$('.gn-card')===null;
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
