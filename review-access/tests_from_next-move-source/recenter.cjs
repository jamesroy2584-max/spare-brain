const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',reducedMotion:'reduce'});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);};
const vis=(sel)=>p.$eval(sel,e=>{if(e.hidden)return 'hidden';const r=e.getBoundingClientRect();return {top:Math.round(r.top),bot:Math.round(r.bottom),inView:r.top<innerHeight-60&&r.bottom>60};});
await load();for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>JSON.parse(localStorage.nextmove||'{}').clk?.rpg);
await set({fl:5,best:25,gold:999,evP:null});await load();
for(const k of ['bag','shop','ach']){await p.click(`#cr-hud [data-cr=${k}]`);await p.waitForTimeout(300);o[k]={panel:await vis('#cr-'+k),back:await vis('#cr-back')};if(k==='shop')await p.screenshot({path:'/tmp/wq3/recenter-shop.png'});
 await p.click('#cr-back');await p.waitForTimeout(300);o[k].after={grid:await vis('#bw-grid'),back:await vis('#cr-back')};}
// toggle via HUD button closes and recenters
await p.click('#cr-hud [data-cr=bag]');await p.waitForTimeout(300);await p.click('#cr-hud [data-cr=bag]');await p.waitForTimeout(300);o.toggle={grid:await vis('#bw-grid'),bag:await vis('#cr-bag'),back:await vis('#cr-back')};
// goblins found
await p.click('#bw-gob');await p.waitForTimeout(300);o.gob={log:await vis('#bw-log'),back:await vis('#cr-back')};await p.click('#cr-back');await p.waitForTimeout(300);o.gob.after={grid:await vis('#bw-grid'),log:await vis('#bw-log')};
// panel switch shop->bag while scrolled down
await p.click('#cr-hud [data-cr=shop]');await p.waitForTimeout(300);await p.click('#cr-hud [data-cr=bag]');await p.waitForTimeout(300);o.switch={bag:await vis('#cr-bag'),shop:await vis('#cr-shop')};await p.click('#cr-back');
// story card
await set({evP:{k:'camp',ri:0,ord:[0,1,2]}});await load();await p.evaluate(()=>scrollTo(0,0));
await p.click('#cr-hud [data-cr=bag]');await p.waitForTimeout(300);await p.click('#cr-back');await p.waitForTimeout(300);o.storyBack=await vis('#cr-ev');
await p.click('#cr-ev [data-ev="0"]');await p.click('[data-ev=go]');await p.waitForTimeout(300);o.afterStory=await vis('#bw-grid');
await p.screenshot({path:'/tmp/wq3/recenter-grid.png'});
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
