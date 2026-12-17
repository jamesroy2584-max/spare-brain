const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',timezoneId:'America/Chicago'});await ctx.addInitScript(fake('2026-11-30T12:36:00'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));const W=(t=350)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/');await W(800);await p.click('.tabs [data-view="list"]');await W(300);await p.click('#t3-demo');await W(300);
const DOG0="Don't scream and don't run.\nStand still, sideways, arms close. Avoid direct eye contact.\nSay \"No\" or \"Go home\" in a calm, low voice.\nWhen it loses interest, back away slowly until it's out of sight.";
const DOG=await p.evaluate(()=>{const G=window.GUIDES.find(g=>g.id==='dog');return G.steps.join('\n');});
await p.evaluate((DOG)=>{const S=JSON.parse(localStorage.nextmove);const tp=S.tasks[0];const mk=(id,title,x)=>Object.assign(JSON.parse(JSON.stringify(tp)),{id,title,done:false,log:[],lastDone:0,care:null,win:null,tod:null,where:'any',guide:null,cat:'home',mins:5,eff:1,imp:2,rep:0,at:null,due:null,notes:''},x);
 S.tasks=[mk('dg2','Feed cat',{notes:'Bowl\nFood'}),mk('dog','Feed dog lunch',{at:'13:00',due:'2026-11-30',rep:1,imp:3,notes:DOG}),mk('cup','Wash my cup',{notes:'Rinse\nDry'})];delete S.mig151;S.ctx.time=30;S.ctx.energy=2;S.ctx.cat='any';S.ctx.loc=null;S.sitrep=null;localStorage.nextmove=JSON.stringify(S);},DOG);
await p.goto('http://localhost:8777/');await W(900);
o.dogNotes=await p.evaluate(()=>JSON.parse(localStorage.nextmove).tasks.map(t=>t.id+':'+t.notes));
await p.evaluate(()=>document.querySelector('[data-coach]').click());await W(400);
o.pick1=await p.$eval('.co-t',e=>e.textContent);if(o.pick1==='Feed cat'){await p.click('#co-skip');await W(300);o.pick1b=await p.$eval('.co-t',e=>e.textContent);}
await p.click('#co-skip');await W(300);o.pick2=await p.$eval('.co-t',e=>e.textContent);o.meta2=await p.$eval('.co-meta',e=>e.textContent).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/v151.png'});
// step suggestions in add form
await p.click('.tabs [data-view="list"]');await W(300);await p.click('[data-act="add"] >> nth=0');await W(300);await p.fill('#f-title','Feed dog lunch');await p.dispatchEvent('#f-title','input');await p.focus('#f-notes').catch(()=>{});await W(300);
o.sugg=await p.evaluate(()=>document.querySelector('#f-notes-s')?.innerText||'');
o.s3='';await p.fill('#f-title','Dog choking');await p.dispatchEvent('#f-title','input');await p.focus('#f-notes').catch(()=>{});await W(300);o.s3=(await p.evaluate(()=>document.querySelector('#f-notes-s')?.innerText||'')).slice(0,90);
await p.fill('#f-title','Fix a leaky faucet');await p.dispatchEvent('#f-title','input');await p.focus('#f-notes').catch(()=>{});await W(300);o.sugg2=(await p.evaluate(()=>document.querySelector('#f-notes-s')?.innerText||'')).slice(0,120);
await b.close();
// 12:46: within 15 min, dog task gets picked
const b2=await chromium.launch();const c2=await b2.newContext({viewport:{width:412,height:917},serviceWorkers:'block',timezoneId:'America/Chicago'});await c2.addInitScript(fake('2026-11-30T12:46:00'));const q=await c2.newPage();q.on('pageerror',e=>errs.push(e.message));
await q.goto('http://localhost:8777/');await q.waitForTimeout(800);await q.click('.tabs [data-view="list"]');await q.waitForTimeout(300);await q.click('#t3-demo');await q.waitForTimeout(300);
await q.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);const tp=S.tasks[0];S.tasks=[Object.assign(JSON.parse(JSON.stringify(tp)),{id:'dog',title:'Feed dog lunch',done:false,log:[],lastDone:0,care:null,win:null,tod:null,where:'any',guide:null,cat:'home',mins:5,eff:1,imp:3,rep:1,at:'13:00',due:'2026-11-30',notes:'Bowl\nFood'})];S.ctx.time=30;S.ctx.energy=2;S.ctx.cat='any';S.sitrep=null;localStorage.nextmove=JSON.stringify(S);});
await q.goto('http://localhost:8777/');await q.waitForTimeout(900);await q.evaluate(()=>document.querySelector('[data-coach]').click());await q.waitForTimeout(400);o.pick1246=await q.$eval('.co-t',e=>e.textContent);o.steps1246=await q.$$eval('.co-steps li',L=>L.map(e=>e.textContent));
console.log(JSON.stringify({o,errs},null,1));await b2.close();})();
