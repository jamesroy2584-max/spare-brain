const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const now=Date.now(),d=new Date().toLocaleDateString('en-CA');
const T=(id,title,cat,extra={})=>({id,title,cat,due:d,at:null,rep:0,mins:10,imp:2,eff:1,notes:'',photo:null,ar:0.75,anno:[],created:now,done:null,skips:0,snooze:null,where:'any',log:[],...extra});
const seed={tasks:[T('a','10 minute cleanup','home'),T('b','Walk the dog','home'),T('c','Pick up prescription','errands'),T('d','Clean up inbox','work'),T('e','Stretch before bed','selfcare'),T('f','10-minute reset','home',{rt:'tidy',rep:1}),T('g','Let Rex out, or walk','home',{rt:'p:x:outam',rep:1}),T('h','Water the plants','home')],
 ctx:{time:30,energy:2,cat:'any',loc:null},started:true,trk:{on:true,today:true,ask:true,v90:1,v91:1,use:{bed:true,ck1:true,ck2:true},custom:[{k:'ck1',name:'Brief exercise'},{k:'ck2',name:'Tidy home'},{k:'ck3',name:'Headache'}],log:[{k:'ck1',at:now-864e5,d:'2026-11-29',a:{}},{k:'ck2',at:now-864e5,d:'2026-11-29',a:{}}],ans:[]}};
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(s=>localStorage.nextmove=JSON.stringify(s),seed);
await p.goto('http://localhost:8777/?qa');await p.waitForTimeout(1200);
const st=()=>p.evaluate(()=>window.__aid.S().trk);
let t=await st();o.mig={custom:t.custom.map(c=>c.name),use:t.use,logKs:t.log.map(e=>e.k)};
for(const id of 'abcdefgh')await p.evaluate(i=>window.__aid.done(i),id);await p.waitForTimeout(300);
t=await st();o.auto=t.log.filter(e=>e.auto).map(e=>e.auto+':'+e.k);
// undo via toast on last auto: complete one more then click toast undo
await p.evaluate(()=>{const S=window.__aid.S();S.tasks.push({...S.tasks[0],id:'z',title:'Vacuum the rug',done:null,log:[]});});
await p.evaluate(()=>window.__aid.done('z'));await p.waitForTimeout(200);
const ub=await p.$('#toast button');o.undoBtn=!!ub;if(ub){await ub.click();await p.waitForTimeout(300);}
t=await st();o.afterUndo=t.log.filter(e=>e.auto==='z').length;
await p.goto('http://localhost:8777/?qa#trk');await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('[data-go-trk]')?.click());await p.waitForTimeout(500);
o.view=await p.evaluate(()=>location.hash+' '+[...document.querySelectorAll('.trk-pick .trk-b span')].map(x=>x.textContent).join(','));
await p.screenshot({path:'/tmp/wq3/trk140.png',fullPage:false});
await p.goto('http://localhost:8777/?qa');await p.waitForTimeout(900);
o.quick=await p.evaluate(()=>[...document.querySelectorAll('.trk-today .trk-b')].map(x=>x.textContent.trim()).join(','));
const q=await p.$('.trk-today');if(q){await q.scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/wq3/trk140_today.png'});}
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
