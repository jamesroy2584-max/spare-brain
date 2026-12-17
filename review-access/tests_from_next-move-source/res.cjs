const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);
const n=await p.evaluate(()=>[window.GUIDES.length, window.GUIDES.filter(g=>g.grp==='resist').length, new Set(window.GUIDES.map(g=>g.id)).size]);
await p.click('nav >> text=Guides');await p.waitForTimeout(500);
const sec=p.locator('.g-sec.resist');await sec.scrollIntoViewIfNeeded();await sec.screenshot({path:'/tmp/wq3/res-sec.png'});
await p.click('[data-guide="reswork"]');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/wq3/res-g.png',fullPage:true});
const broken=await p.evaluate(()=>[...document.images].filter(i=>i.complete&&i.naturalWidth===0).map(i=>i.src));
console.log(JSON.stringify({n,broken,errs}));await b.close();})();
