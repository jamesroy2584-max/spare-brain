// v200: rename to Spare Brain
const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
const mk=async()=>{const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,200))});return p};
const w=(p,ms=300)=>p.waitForTimeout(ms);const r={};
// new user: no rename toast
let p=await mk();await p.goto('http://localhost:8777/?qa');await w(p,2200);
r.title=await p.title();r.brand=await p.locator('.brand span').innerText();r.newToast=await p.locator('.toast').allInnerTexts().catch(()=>[]);
await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});await w(p);
await p.screenshot({path:'/tmp/v200/home_new.png'});
r.man=await p.evaluate(async()=>(await (await fetch('manifest.webmanifest')).json()).name);
r.ver=await p.evaluate(()=>window.__aid.ver());
// settings
await p.click('.tabs [data-view="tools"]');await w(p);await p.locator('[data-tool="more"]').click();await w(p,500);
r.share=await p.locator('.share-box h2').innerText().catch(()=>'none');
await p.locator('.share-box').scrollIntoViewIfNeeded().catch(()=>{});await p.screenshot({path:'/tmp/v200/settings.png'});
r.copy=await p.locator('.copy').innerText().catch(()=>'none');
// old user: seed old data, reload -> toast once
p=await mk();await p.goto('http://localhost:8777/?qa');await w(p,600);
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));delete S.rn200;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa');await w(p,2200);r.oldToast=await p.locator('.toast').allInnerTexts().catch(()=>[]);
await p.screenshot({path:'/tmp/v200/toast_old.png'});
await p.goto('http://localhost:8777/?qa');await w(p,2200);r.again=await p.locator('.toast:visible').allInnerTexts().catch(()=>[]);
console.log(JSON.stringify(r,null,1));console.log('errs',JSON.stringify(errs));await b.close();})();
