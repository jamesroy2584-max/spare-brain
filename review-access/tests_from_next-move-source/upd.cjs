const { chromium } = require('/home/user/node_modules/playwright');
const fs=require('fs');const P='/home/user/workspace/wdidn/public/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:375,height:800}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.evaluate(()=>navigator.serviceWorker.ready);await p.reload();await p.waitForTimeout(800);
const ver=()=>p.evaluate(()=>{const m=document.body.innerHTML.match(/Version ([^<]*?)\. Your/);return m&&m[1]});
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));console.log('before',await ver());
const sw0=fs.readFileSync(P+'sw.js','utf8'),app0=fs.readFileSync(P+'app.js','utf8');
fs.writeFileSync(P+'sw.js',sw0.replace('nm-v107','nm-vTEST'));fs.writeFileSync(P+'app.js',app0.replace('Nov 28, 2026 (107)','TEST BUILD'));
try{
 const nav=p.waitForEvent('load',{timeout:20000}).catch(()=>null);
 await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
 const got=await nav;console.log('auto reloaded',!!got);await p.waitForTimeout(800);
 await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));console.log('after',await ver());
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(800);await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));console.log('offline after',await ver());
} finally {fs.writeFileSync(P+'sw.js',sw0);fs.writeFileSync(P+'app.js',app0);}
console.log('ERR',errs);await b.close();})();
