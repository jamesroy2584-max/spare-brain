const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.click('#hc-wrap [data-hc="ok"]').catch(()=>{});
const r={};
for(const g of ['1','2','3','0']){
await p.click('.tabs [data-view=fit]');await p.waitForTimeout(300);await p.evaluate(()=>document.querySelector('[data-fxcheck]').click());await p.waitForTimeout(200);
await p.click('#fc-go');for(let i=0;i<4;i++){await p.click('#fc-skip');await p.waitForTimeout(80);}
r['h'+g]=await p.innerText('h1');await p.click(`[data-fcopt="${g}"]`);await p.click('[data-fcopt="3"]');await p.waitForTimeout(200);
r[g]=(await p.innerText('.fx-plan')).split('\n').slice(0,4).join(' | ');
if(g==='1')await p.screenshot({path:'/tmp/wq3/chk_pt.png'});
await p.click('#fc-x');}
r.errs=errs;console.log(JSON.stringify(r,null,1));await b.close();})();
