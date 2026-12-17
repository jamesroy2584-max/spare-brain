const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(900);
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));const iso=(o)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString('en-CA')};
S.hx=[];S.trk=S.trk||{};S.trk.log=(S.trk.log||[]).filter(e=>e.k!=='crash');const TT=[['brain'],['body','brain'],['nowhere'],['sleepy'],['nowhere','body'],['drained'],['nowhere','brain']];
for(let o=-80;o<=-1;o++){if(o%3===0)continue;const fuel=[1,2,3,1,2][(-o)%5];const e={d:iso(o),at:Date.now()+o*864e5,body:1+((-o)%3),fuel,pain:3+((-o)%5),head:[]};if(fuel===1)e.tt=TT[(-o)%7];S.hx.push(e);}
for(const o of [-70,-52,-33,-30,-12,-5])S.trk.log.push({k:'crash',at:Date.now()+o*864e5,d:iso(o),a:o%2?{heat:1}:{meal:1}});
S.tasks=S.tasks||[];const t={id:'tbusy',title:'busy seed',cat:'home',mins:10,eff:1,imp:1,created:Date.now()-90*864e5,rep:1,log:[]};for(let o=-80;o<=-1;o+=4)for(let k=0;k<5;k++)t.log.push({a:'done',at:Date.now()+o*864e5,mins:5});S.tasks.push(t);
S.pc=[];for(const o of [-60,-20,-3,-1])S.pc.push({d:iso(o),at:Date.now()+o*864e5,p:5,act:6,slp:5,mood:4,str:4});S.pf=[{d:iso(-60),at:1,where:['upback'],feel:['ache'],k:'stiff'},{d:iso(-3),at:3,where:['feet','lowback'],feel:['nerve'],k:'nerve'}];delete S.ttSeen;delete S.sitrep;S.clk=S.clk||{};S.clk.gob=S.clk.gob||{};S.clk.gob.intro={"xmas-2026-12-01":1};
localStorage.setItem('nextmove',JSON.stringify(S));});
await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>location.hash='#hx');await p.waitForTimeout(900);
await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove();document.querySelectorAll('.toast').forEach(t=>t.remove())});
await p.click('[data-hxr="90"]');await p.waitForTimeout(500);
const sum=await p.evaluate(()=>document.querySelector('.hx-sum').textContent);console.log(sum);
const pats=await p.evaluate(()=>[...document.querySelectorAll('.hx-pat li')].map(x=>x.textContent));console.log(pats);
await p.locator('#hx-viz').screenshot({path:'/tmp/wq3/v173-vizfull.png'});
await p.emulateMedia({media:'print'});await p.evaluate(()=>document.body.classList.add('print-hx'));
await p.pdf({path:'/tmp/wq3/v173-full.pdf',format:'Letter',printBackground:true});
await p.emulateMedia({media:'screen'});await p.evaluate(()=>document.body.classList.remove('print-hx'));
// check-in flow
await p.click('.tabs [data-view=brief]');await p.waitForTimeout(600);await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});
if(await p.$('#b-resit'))await p.click('#b-resit');else await p.click('#sr-new');await p.waitForTimeout(400);
for(const [k,o] of [['time','30'],['fuel','1'],['loc','home'],['body','1']]){await p.click(`.sr-o[data-k="${k}"][data-o="${o}"]`);await p.waitForTimeout(450);}
const hasTT=await p.locator('.sr-o[data-k="tt"]').count();
await p.click('.sr-o[data-k="tt"][data-o="nowhere"]');await p.click('.sr-o[data-k="tt"][data-o="brain"]');
await p.locator('.sr-o[data-k="tt"]').first().scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/wq3/v173-checkin.png'});
await p.click('#sr-finish');await p.waitForTimeout(800);await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove();document.querySelectorAll('.toast').forEach(t=>t.remove())});
const card=p.locator('.tt-card');const nc=await card.count();if(nc){await card.scrollIntoViewIfNeeded();await card.screenshot({path:'/tmp/wq3/v173-card.png'});}
const ct=nc?await card.innerText():'';
if(nc&&await p.locator('[data-tt-ok]').count()){await p.click('[data-tt-ok]');await p.waitForTimeout(500);}
const after=await p.evaluate(()=>[document.querySelector('.tt-card h2')?.textContent,JSON.parse(localStorage.getItem('nextmove')).ttSeen, JSON.parse(localStorage.getItem('nextmove')).hx.slice(-1)[0].tt]);
await p.click('.tt-card [data-guide="homefatigue"]');await p.waitForTimeout(700);const gt=await p.evaluate(()=>document.querySelector('main h1')?.textContent);
// non-low day: no tt row
await p.click('.tabs [data-view=brief]');await p.waitForTimeout(500);if(await p.$('#b-resit'))await p.click('#b-resit');await p.waitForTimeout(300);
for(const [k,o] of [['time','30'],['fuel','2'],['loc','home'],['body','1']]){await p.click(`.sr-o[data-k="${k}"][data-o="${o}"]`);await p.waitForTimeout(450);}
const ttSome=await p.locator('.sr-o[data-k="tt"]').count();
console.log(JSON.stringify({ttSome}));
console.log(JSON.stringify({hasTT,nc,ct,after,gt,errs}));await b.close();})();
