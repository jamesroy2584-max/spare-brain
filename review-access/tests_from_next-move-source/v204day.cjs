const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
for(const d of ['am','pm']){await p.click('.tabs [data-view="fit"]');await w();await p.click(`[data-day="${d}"]`);await w();await p.click('[data-dylen="0"]').catch(()=>{});await w();await p.click('#dy-go');await w();
 const miss=[];let n=0;
 for(let i=0;i<20;i++){const h=await p.locator('.dy h1').innerText();if(h==='Done.')break;n++;const fb=await p.getAttribute('figure.fig','data-fb').catch(()=>null);
  if(!fb)miss.push(h);else{await w(900);const ok=await p.evaluate(()=>[...document.querySelectorAll('figure[data-fb] img.fb-f')].every(i=>i.complete&&i.naturalWidth>0));if(!ok)errs.push('img '+fb);
   if(['neck','twist','sbend','fig4','sfold','pbreath'].includes(fb)&&!r['s_'+fb]){r['s_'+fb]=1;await p.screenshot({path:`/tmp/v195/d204_${d}_${fb}.png`});}}
  await p.click('#dy-next');await w(250);}
 r[d]={steps:n,noFlip:miss};await p.click('#dy-x2').catch(()=>{});await w();}
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
