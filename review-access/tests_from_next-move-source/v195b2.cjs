const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="fit"]');await w();await p.click('#fx-all summary');await w();
r.thumbs=await p.locator('.fx-th img.fb-th').count();
const ids=['slegext','sarm','scatcow','spunch','sroll','sit2stand','wallpush','calf','bside','heelslide'];r.ok=[];
for(const id of ids){const row=p.locator(`.fx-row[data-fx="${id}"]`);if(!await row.count()){errs.push('no row '+id);continue}
 await row.scrollIntoViewIfNeeded();await row.click();await w(600);
 const fb=await p.getAttribute('figure.fig','data-fb').catch(()=>null);
 await w(2600);const seen=await p.evaluate(()=>[...document.querySelectorAll('figure[data-fb] img.fb-f')].map(i=>i.complete&&i.naturalWidth>0));
 if(fb!==id||seen.length!==4||seen.includes(false))errs.push('bad '+id+' '+fb+' '+seen);else r.ok.push(id);
 if(id==='sroll')await p.locator('figure.fig').screenshot({path:'/tmp/v195/ui_sroll.png'});
 await p.goBack().catch(()=>{});await w(400);
 if(!await p.locator(`.fx-row[data-fx="${ids[ids.indexOf(id)+1]||id}"]`).isVisible().catch(()=>false)){await p.click('.tabs [data-view="fit"]').catch(()=>{});await w();await p.click('#fx-all summary').catch(()=>{});await w();}
}
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
