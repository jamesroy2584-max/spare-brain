const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="fit"]');await w();
await p.locator('.fx-day').scrollIntoViewIfNeeded();await p.locator('.fx-day').screenshot({path:'/tmp/v195/dy_card.png'});
await p.click('[data-day="am"]');await w();
r.full=await p.locator('.dy-ol li').count();await p.screenshot({path:'/tmp/v195/dy_intro.png',fullPage:true});
await p.click('[data-dylen="1"]');await w();r.short=await p.locator('.dy-ol li').count();
await p.click('[data-dylen="0"]');await w();
await p.click('#dy-go');await w();
const figs={};
for(let i=0;i<20;i++){const h=await p.locator('.dy h1').innerText();const fb=await p.getAttribute('figure.fig','data-fb').catch(()=>null);figs[h]=fb;
 if(i===1){await w(1500);await p.screenshot({path:'/tmp/v195/dy_step.png'});const seen=await p.evaluate(()=>[...document.querySelectorAll('figure[data-fb] img.fb-f')].map(i=>i.complete&&i.naturalWidth>0));if(fb!=='reach'||seen.includes(false))errs.push('reach fig '+fb+seen)}
 if(i===13){await p.screenshot({path:'/tmp/v195/dy_opt.png'})}
 if(h==='Done.')break;await p.click('#dy-next');await w(250);}
r.figs=figs;await p.screenshot({path:'/tmp/v195/dy_done.png'});
r.log=await p.evaluate(()=>JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/nm|next/i.test(k)&&localStorage.getItem(k).includes('"fit"')))||'{}').fit?.log?.map(l=>l.ex));
await p.click('#dy-x2');await w();r.check=await p.locator('[data-day="am"]').innerText();
await p.click('[data-day="pm"]');await w();await p.click('[data-dylen="1"]');await w();r.pmShort=await p.locator('.dy-ol li').count();
await p.click('#dy-list');await w(400);r.listed=await p.locator('.dy .fx-tr').innerText();
await p.click('#dy-go');await w();await p.click('#dy-end');await w();r.pmDone=await p.locator('.dy h1').innerText();
console.log(JSON.stringify(r),'errs',JSON.stringify(errs));await b.close()})();
