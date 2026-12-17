const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const r={};let n=0;const U='http://localhost:8777/';
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove||'{}'));
const vis=(id)=>p.$eval(id,e=>!e.hidden&&e.offsetHeight>0);
await p.clock.install();
await p.goto(U);await p.clock.runFor(800);
r.chips=await p.$$eval('.toy-row:first-of-type .toy-chip',a=>a.map(x=>x.textContent.trim()));
await p.screenshot({path:'/tmp/wq3/t2_today.png'});
// breathe
await p.goto(U+'?a='+(n++)+'#breathe');await p.clock.runFor(600);r.br=await vis('#br-stage');r.countHidden=await p.$eval('.clk-today',e=>e.hidden);
await p.click('[data-brp="3"]');await p.click('[data-brl="1"]');await p.click('#br-go');await p.clock.runFor(1500);r.cue1=await p.textContent('#br-cue');
await p.screenshot({path:'/tmp/wq3/t2_breathe.png'});
await p.clock.runFor(4000);r.cue2=await p.textContent('#br-cue');
await p.clock.runFor(60000);r.brEnd=await p.textContent('#br-n');r.brBtn=await p.textContent('#br-go');
// focus
await p.click('[data-cm="focus"]');await p.click('[data-fol="1"]');await p.click('#fo-go');
let caught=0;for(let i=0;i<60;i++){await p.clock.runFor(1000);if(await p.$eval('#fo-orb',e=>e.classList.contains('gold'))){await p.tap('#fo-orb',{force:true});caught++;if(caught===1)await p.screenshot({path:'/tmp/wq3/t2_focus.png'});}}
await p.clock.runFor(2000);r.foMsg=await p.textContent('#fo-msg');r.caught=caught;
// spinner
await p.click('[data-cm="spin"]');await p.clock.runFor(300);const bb=await p.$eval('#sp-field',e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]});
await p.mouse.move(bb[0]+100,bb[1]);await p.mouse.down();for(let i=1;i<=8;i++){const a=i*0.25;await p.mouse.move(bb[0]+100*Math.cos(a),bb[1]+100*Math.sin(a));await p.clock.runFor(16);}await p.mouse.up();
await p.clock.runFor(500);r.rpm=+await p.textContent('#sp-rpm');await p.screenshot({path:'/tmp/wq3/t2_spin.png'});
await p.clock.runFor(120000);r.rpmEnd=+await p.textContent('#sp-rpm');r.best=await p.textContent('#sp-best');
// garden
await p.click('[data-cm="garden"]');await p.clock.runFor(400);r.g=await vis('#g-stage');
const cb=await p.$eval('#g-cv',e=>{const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height]});
const drag=async(pts)=>{await p.mouse.move(cb[0]+pts[0][0]*cb[2],cb[1]+pts[0][1]*cb[2]);await p.mouse.down();for(const q of pts.slice(1)){await p.mouse.move(cb[0]+q[0]*cb[2],cb[1]+q[1]*cb[2],{steps:6});await p.clock.runFor(16);}await p.mouse.up();await p.clock.runFor(50);};
await drag([[0.05,1.05],[0.3,0.95],[0.6,1.1],[0.95,1.0]]);
let S=await st();r.strokes=S.t2.g.rk.length;
// stone drag
await drag([[0.3,0.42],[0.45,0.5]]);S=await st();r.stoneX=S.t2.g.st[0].x;
await p.screenshot({path:'/tmp/wq3/t2_garden.png'});
// simulate time away
await p.click('#clk-close');await p.goto(U+'manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.last=Date.now()-21*3.6e6;localStorage.nextmove=JSON.stringify(S);});
await p.goto(U+'?a='+(n++));await p.clock.runFor(600);r.badge=await p.$('.toy-chip.need')!==null;
await p.goto(U+'?a='+(n++)+'#garden');await p.clock.runFor(600);r.awayMsg=await p.textContent('#g-msg');S=await st();r.leaves=S.t2.g.lf.length;r.moved=S.t2.g.st.filter(s=>s.m).length;
await p.screenshot({path:'/tmp/wq3/t2_garden_away.png'});
// tend: rake each leaf, nudge moved stones
for(const l of S.t2.g.lf){await drag([[l.x-0.04,l.y],[l.x+0.04,l.y]]);}
for(const s of S.t2.g.st.filter(s=>s.m)){await drag([[s.x,s.y],[s.x+0.01,s.y]]);}
S=await st();r.after=S.t2.g.lf.length+'/'+S.t2.g.st.filter(s=>s.m).length;r.tidyMsg=await p.textContent('#g-msg');r.tend=Object.keys(S.t2.g.tend||{}).length;
// night
await p.click('[data-gth="night"]');await p.clock.runFor(300);r.px=await p.$eval('#g-cv',e=>e.classList.contains('px')+' '+e.width);
await p.evaluate(()=>{});await p.screenshot({path:'/tmp/wq3/t2_night.png'});
const ib=await p.$eval('#g-cv',e=>{const r=e.getBoundingClientRect();return [r.left+r.width*0.86,r.top+r.width*0.13]});await p.mouse.click(ib[0],ib[1]);await p.clock.runFor(100);r.idol=await p.textContent('#g-msg');
// night shift with sigils
await p.click('#clk-close');await p.goto(U+'manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.t2.g.last=Date.now()-21*3.6e6;localStorage.nextmove=JSON.stringify(S);});
await p.goto(U+'?a='+(n++)+'#garden');await p.clock.runFor(3000);S=await st();r.nightMsg=await p.textContent('#g-msg');r.sig=S.t2.g.sg.length;
await p.screenshot({path:'/tmp/wq3/t2_night_away.png'});
// toys page
await p.click('#clk-close');await p.goto(U+'?a='+(n++)+'#toys');await p.clock.runFor(500);r.groups=await p.$$eval('.toy-gh',a=>a.map(x=>x.textContent));r.tiles=await p.$$eval('.toy-tile',a=>a.length);r.x=await p.$$eval('.toy-x',a=>a.map(x=>x.textContent));
await p.screenshot({path:'/tmp/wq3/t2_toys.png',fullPage:true});
// task via breathe
await p.click('#toy-add');await p.clock.runFor(100);await p.goto(U+'manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.tasks.forEach(t=>{if(!t.toy)t.done=Date.now()});S.sitrep={time:30,fuel:2,loc:'home',body:1,head:[],fire:'none',at:Date.now()};localStorage.nextmove=JSON.stringify(S);});
await p.goto(U+'?a='+(n++));await p.clock.runFor(600);
const sb=await p.$('.next [data-act="start"]');r.sbTxt=await p.evaluate(()=>document.body.dataset.view+'|'+(document.querySelector('.next h2,.next h1')||{}).textContent);if(sb){await sb.click();await p.clock.runFor(300);await p.click('[data-cm="breathe"]');await p.click('[data-brp="3"]');await p.click('[data-brl="1"]');await p.click('#br-go');await p.clock.runFor(65000);await p.click('#clk-close');await p.clock.runFor(300);await new Promise(r=>setTimeout(r,600));await p.clock.runFor(300);S=await st();r.taskDone=!!S.tasks.find(t=>t.toy).done;}
// guide breathe CTA
await p.goto(U+'?a='+(n++)+'#g=calm');await p.clock.runFor(500);r.brCta=await p.$('.cta-row [data-clk="breathe"]')!==null;
for(const h of ['spinner','box','zen','focus']){await p.goto(U+'?h='+(n++)+'#'+h);await p.clock.runFor(500);r['h_'+h]=await p.evaluate(()=>document.getElementById('clk').open&&document.querySelector('[data-cm][aria-checked="true"]').dataset.cm);}
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
