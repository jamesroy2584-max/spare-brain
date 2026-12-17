const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const r={};
for(const k of ['river','spiral','ripples','lines']){
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(k+e.message));
await p.clock.install({time:new Date(2026,10,30,13)});
await p.goto('http://localhost:8777/?qa#garden');await p.clock.runFor(1500);
await p.evaluate(()=>{for(let i=0;i<3;i++)document.querySelector('#g-add').click();});
await p.evaluate(()=>{const G=__gdn.g();G.dc=[{k:'lantern',x:.5,y:.5},{k:'sakura',x:.5,y:.6}];});
await p.evaluate(()=>document.querySelector('#g-arr').click());await p.clock.runFor(6000);
await p.evaluate(k=>document.querySelector(`[data-gad="${k}"]`)?.click(),k);
await p.evaluate(k=>{__gdn.g().adk=k;__gdn.g().ad=null;},k);
await p.click('#g-auto');
for(let i=0;i<60;i++){await p.clock.runFor(15000);if(await p.evaluate(()=>__gdn.g().ad&&__gdn.g().ad.done))break;}
r[k]=await p.evaluate(()=>[__gdn.g().ad, __gdn.g().rk.length]);
await p.screenshot({path:`/tmp/wq3/gdn5_${k}.png`});await ctx.close();}
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
