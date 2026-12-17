// v196: guided daily health check
const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};const sh=(n)=>p.screenshot({path:'/tmp/v195/dc_'+n+'.png'});
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
// trackers on, plus a typed task like the user's
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.trk={on:true,use:{meds:true,mood:true,water:true,eat:true,off:true},custom:[],log:[],ans:[]};const t=S.tasks[0]?{...S.tasks[0]}:{};S.tasks.push({...t,id:'hc1',title:'Health check.',done:null,due:new Date().toLocaleDateString('en-CA'),at:null,rep:0,mins:15,eff:1,imp:3,notes:'',fit:undefined,trk:undefined,guide:undefined,hc:undefined,snooze:null,skips:0,log:[]});localStorage.setItem('nextmove',JSON.stringify(S))});
await p.reload();await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
r.isHc=await p.evaluate(()=>{const DC=window.NMDaily({});return [DC.isHc({title:'Health check.'}),DC.isHc({title:'Daily nurse check'}),DC.isHc({title:'Health check: is it serious?'}),DC.isHc({title:'Check the mail'})]});
await p.click('.tabs [data-view="health"]');await w();
await p.locator('[data-dc]').first().scrollIntoViewIfNeeded();await p.locator('.hb-row:has([data-dc])').screenshot({path:'/tmp/v195/dc_row.png'});
await p.click('[data-dc]');await w();await sh('0intro');
await p.click('[data-dcnext]');await w();await sh('1meds');
await p.click('[data-dca="meds"][data-v="no"]');await w();await sh('1tip');r.tip=await p.locator('.dc-tip').innerText();
await p.click('[data-dca="meds"][data-v="yes"]');await w();
r.food=await p.locator('.dc h1').innerText();await p.click('[data-dca="food"][data-v="drink"]');await w();await sh('2tip');await p.click('[data-dcnext]');await w();
r.painQ=await p.locator('.dc h1').innerText();await sh('3pain');await p.click('[data-dcp="5"]');await w();await sh('3pain2');
await p.click('[data-dca="usual"][data-v="worse"]');await w();
r.newQ=await p.locator('.dc h1').innerText();await p.click('[data-dcnew="fever"]');await p.click('[data-dcnew="numb"]');await w(100);await sh('4new');await p.click('[data-dcnext]');await w();
r.skinQ=await p.locator('.dc h1').innerText();await p.click('[data-dca="skin"][data-v="ok"]');await w();
r.moodQ=await p.locator('.dc h1').innerText();await sh('6mood');await p.click('[data-dcmood="2"]');await w();
r.done=await p.locator('.dc h1').innerText();await p.screenshot({path:'/tmp/v195/dc_7done.png',fullPage:true});
r.acts=await p.locator('.dc .cta-row .btn').allInnerTexts();
r.st=await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));return {dc:S.dc?.length,pc:S.pc?.slice(-1)[0]?.p,trk:S.trk.log.map(e=>e.k+(e.v?':'+e.v:'')),task:S.tasks.find(t=>t.id==='hc1')?.done?'done':'open'}});
await p.click('[data-dcadd]');await w();r.added=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).tasks.filter(t=>t.hc===1&&!t.done).length);
await p.click('[data-dcend]');await w();r.back=await p.evaluate(()=>document.body.dataset.view);
// Coach shows Walk me through it for the new task
await p.click('.tabs [data-view="brief"]');await w();await p.locator('[data-coach]').first().click();await w(400);
r.coach=await p.locator('.coach').innerText().catch(()=>'');await sh('coach');
// guide
await p.click('.tabs [data-view="health"]');await w();await p.locator('[data-dc]').first().click();await w();await p.click('[data-dcback]');await w();r.guideBtn=await p.locator('#main [data-dc]').count();
// back from step 2 returns to step 1
await p.click('#main [data-dc]');await w();await p.click('[data-dcnext]');await w();await p.click('[data-dca="meds"][data-v="yes"]');await w();await p.click('[data-dcback]');await w();r.backTo=await p.locator('.dc h1').innerText();
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
