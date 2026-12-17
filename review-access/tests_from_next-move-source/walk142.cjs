const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:412,height:917},serviceWorkers:'block'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const seed={tasks:[],ctx:{time:30,energy:2,cat:'any',loc:null},started:true,rt:{pets:[{id:'x',kind:'dog',name:'Rex'},{id:'y',kind:'cat',name:'Mo'}]},trk:{on:true,today:true,ask:true,v90:1,v91:1,v140:1,use:{move:true,tidy:true},custom:[],log:[],ans:[]}};
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(s=>localStorage.nextmove=JSON.stringify(s),seed);
await p.goto('http://localhost:8777/?qa');await p.waitForTimeout(1200);
o.tasks=await p.evaluate(()=>window.__aid.S().tasks.map(t=>t.rt+'|'+t.title));
o.flag=await p.evaluate(()=>window.__aid.S().rt.w141);
await p.evaluate(()=>{const t=window.__aid.S().tasks.find(t=>t.rt==='p:x:walk');t.due=new Date().toLocaleDateString('en-CA');window.__aid.done(t.id)});await p.waitForTimeout(300);
o.log=await p.evaluate(()=>window.__aid.S().trk.log.map(e=>e.k+':'+e.auto));
// turn off, reload: must not come back
await p.evaluate(()=>{const S=window.__aid.S();S.tasks=S.tasks.filter(t=>t.rt!=='p:x:walk');localStorage.nextmove=JSON.stringify(S)});
await p.reload();await p.waitForTimeout(1000);
o.after=await p.evaluate(()=>window.__aid.S().tasks.filter(t=>t.rt==='p:x:walk').length);
// new household adds dog via UI defaults
const it=await p.evaluate(()=>1);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
