const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',timezoneId:'America/Chicago'});await ctx.addInitScript(fake('2026-11-28T10:00:00'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const S=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.click('.tabs [data-view="list"]');await p.waitForTimeout(300);await p.click('#t3-demo');await p.waitForTimeout(300);
const checkin=async(a)=>{await p.click('.tabs [data-view="brief"]').catch(()=>{});await p.waitForTimeout(200);const n=await p.$('#sr-new');if(n)await n.click();else await p.click('#b-resit');await p.waitForTimeout(200);
 for(const [k,v] of [['time',a.time],['fuel',a.fuel],['loc',a.loc],['body',a.body]]){await p.click(`.sr-o[data-k="${k}"][data-o="${v}"]`);await p.waitForTimeout(350);if(await p.$(`.sr-o[data-k="${k}"]`))await p.click('#sr-skip');await p.waitForTimeout(200);}
 if(a.pain!=null)await p.click(`[data-srp="${a.pain}"]`);for(const h of a.head||[])await p.click(`.sr-o[data-k="head"][data-o="${h}"]`);if(a.sleep)await p.click(`.sr-o[data-k="sleep"][data-o="${a.sleep}"]`);
 for(const t of a.tags||[])await p.click(`.sr-t[data-t="${t}"]`);await p.click('#sr-finish2');await p.waitForTimeout(400);
 return p.$eval('.care-box',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);};
o.bad=await checkin({time:60,fuel:1,loc:'home',body:3,pain:7,head:['anxious'],sleep:1});
let s=await S();o.careTasks=s.tasks.filter(t=>t.care&&!t.done).map(t=>t.care);
await p.waitForTimeout(2500);await p.$eval('.care-box',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/care-plan.png'});
await p.click('.tabs [data-view="sitrep"]').catch(()=>{});
o.planTop=await p.$eval('.next h1',e=>e.textContent).catch(()=>null);o.why=await p.$eval('.next .why',e=>e.innerText.split('\n')[0]).catch(()=>null);
// hysteresis: pain 5, body some -> pain care kept, rest cleared (energy good)
o.mid=await checkin({time:60,fuel:3,loc:'home',body:2,pain:5,head:['anxious'],sleep:1});
s=await S();o.midTasks=s.tasks.filter(t=>t.care&&!t.done).map(t=>t.care);
o.good=await checkin({time:60,fuel:3,loc:'home',body:1,pain:2,head:['fine'],sleep:3});
s=await S();o.goodTasks=s.tasks.filter(t=>t.care&&!t.done).map(t=>t.care);
// settings off one rule
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);await p.click('.tabs [data-view="tools"]');await p.waitForTimeout(300);await p.click('text=Settings and backup >> nth=0');await p.waitForTimeout(300);o.settings=await p.$$eval('[data-care]',e=>e.length);await p.uncheck('[data-care="water"]');
o.again=await checkin({time:60,fuel:2,loc:'home',body:2,pain:3});s=await S();o.noWater=s.tasks.filter(t=>t.care&&!t.done).map(t=>t.care);o.off=s.care.off;
// expiry: age the care tasks 17h
await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.tasks.forEach(t=>{if(t.care)t.created-=17*3600e3});localStorage.nextmove=JSON.stringify(S);});await p.reload();await p.waitForTimeout(600);s=await S();o.expired=s.tasks.filter(t=>t.care).length;
// time of day: evening task, timed repeat later, plain timed task
await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);const d=new Date();const iso=d.toLocaleDateString('en-CA');const mk=(x)=>Object.assign({id:'x'+Math.random(),title:'',cat:'home',due:null,at:null,rep:0,mins:5,imp:3,eff:1,notes:'',photo:null,ar:.75,anno:[],created:Date.now()-5*864e5,done:null,skips:0,snooze:null,where:'any',log:[]},x);
 S.tasks.push(mk({title:'Evening stretch',tod:'eve'}),mk({title:'Night meds',rep:1,due:iso,at:'20:00'}),mk({title:'Mail the form',due:iso,at:'17:00'}));S.sitrep=null;localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/');await p.waitForTimeout(700);await p.click('.tabs [data-view="list"]');await p.waitForTimeout(300);
o.top3=await p.$$eval('.t3 .t3-t',e=>e.map(x=>x.textContent));o.later=await p.$eval('.t3-soon',e=>e.innerText).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/care-top3.png'});
// edit form chips

await p.click('.t3-main >> nth=0');await p.waitForTimeout(400);o.todChips=await p.$$eval('#f-tod button',e=>e.map(x=>x.textContent));await p.$eval('#f-tod',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/care-form.png'});o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
