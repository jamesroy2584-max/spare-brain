const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.clock.install({time:new Date(2026,10,30,13)});
await p.goto('http://localhost:8777/?qa#garden');await p.clock.runFor(1500);
r.lay=await p.evaluate(()=>__gdn.lay().n);r.design=await p.evaluate(()=>__gdn.design());
// breathing big
await p.click('#g-menu');await p.waitForTimeout(100);await p.click('#g-br');await p.click('#g-back');
await p.clock.runFor(2500);await p.screenshot({path:'/tmp/wq3/gdn4_br_in.png'});
await p.clock.runFor(8000);await p.screenshot({path:'/tmp/wq3/gdn4_br_out.png'});
await p.$eval('#g-br',e=>e.click());
// add stones and arrange
for(let i=0;i<3;i++) await p.$eval('#g-add',e=>e.click());
r.left0=await p.evaluate(()=>__gdn.left());
await p.$eval('#g-arr',e=>e.click());await p.clock.runFor(6000);r.left1=await p.evaluate(()=>__gdn.left());r.msgArr=await p.textContent('#g-msg');
// auto
await p.click('#g-auto');await p.clock.runFor(1500);r.msgA=await p.textContent('#g-msg');
await p.clock.runFor(30000);r.msgB=await p.textContent('#g-msg');r.steps=await p.evaluate(()=>__gdn.steps()&&__gdn.steps().length);
await p.screenshot({path:'/tmp/wq3/gdn4_auto_mid.png'});
for(let k=0;k<40;k++){await p.clock.runFor(15000);const d=await p.evaluate(()=>__gdn.g().ad&&__gdn.g().ad.done);if(d)break;}
r.ad=await p.evaluate(()=>__gdn.g().ad);r.msgC=await p.textContent('#g-msg');
await p.screenshot({path:'/tmp/wq3/gdn4_auto_done.png'});
await p.click('#g-menu');await p.waitForTimeout(150);await p.locator('#g-ad').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/wq3/gdn4_menu.png'});
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
