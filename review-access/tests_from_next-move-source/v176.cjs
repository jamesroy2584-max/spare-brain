const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' | ')));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const out={};
const hc=async()=>{if(await p.$('#hc-wrap [data-hc="ok"]'))await p.click('#hc-wrap [data-hc="ok"]');};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await hc();
if(await p.$('[data-cr="on"]'))await p.click('[data-cr="on"]');await p.waitForTimeout(400);await hc();
await p.evaluate(()=>window.__wxF(1));await p.waitForTimeout(1200);out.main=await p.evaluate(()=>window.__wx());
await p.screenshot({path:'/tmp/wq3/v176-main.png'});
// canvas sits behind: element at a bubble center is the bubble, not the canvas
out.hitBubble=await p.evaluate(()=>{const q=document.querySelector('.bw-b').getBoundingClientRect();return document.elementFromPoint(q.left+q.width/2,q.top+q.height/2)?.className});
out.canvas=await p.evaluate(()=>{const c=document.getElementById('cr-wx');return c?{z:getComputedStyle(c).zIndex,pe:getComputedStyle(c).pointerEvents,w:c.width}:null});
await p.click('#bw-grid .bw-b:not(.pp)',{timeout:3000}).then(()=>out.realTap='ok').catch(e=>out.realTap=e.message.slice(0,120));
// wing: force Frostbitten Workshop and boss floor
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.wg={fl:5,id:'xmas'};localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1500);await hc();await p.waitForTimeout(1200);out.xmasBoss=await p.evaluate(()=>window.__wx());await p.screenshot({path:'/tmp/wq3/v176-snow.png'});
for(const id of ['tks','pir','val','ny']){await p.goto('http://localhost:8777/sw.js');await p.evaluate((id)=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.wg={fl:2,id};localStorage.setItem('nextmove',JSON.stringify(S));},id);await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1500);await hc();await p.evaluate(()=>window.__wxF(1));await p.waitForTimeout(900);out[id]=await p.evaluate(()=>window.__wx());await p.screenshot({path:`/tmp/wq3/v176-${id}.png`});}
// off switch via the Bag
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.wg=null;S.clk.rpg.fl=10;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1500);await hc();await p.waitForTimeout(800);out.boss10=await p.evaluate(()=>window.__wx());await p.screenshot({path:'/tmp/wq3/v176-rain.png'});
// boss floor always has weather (no force)
out.bossTgt=(await p.evaluate(()=>window.__wx())).tgt;
// calm spell on a normal floor: idle, nothing drawn
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.fl=3;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1500);await hc();
await p.evaluate(()=>window.__wxF(0));await p.waitForTimeout(1600);out.calm=await p.evaluate(()=>window.__wx());
await p.evaluate(()=>window.__wxF(1,true));await p.waitForTimeout(2600);out.fadeMid=await p.evaluate(()=>window.__wx());
await p.waitForTimeout(3200);out.fadeDone=await p.evaluate(()=>window.__wx());
await p.evaluate(()=>window.__wxF(0,true));await p.waitForTimeout(6500);out.fadeOut=await p.evaluate(()=>window.__wx());
await p.evaluate(()=>window.__wxF(1));
// rolls over many floors: count how many get weather (should be roughly half)
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await p.waitForTimeout(500);
out.paused=await p.evaluate(()=>window.__wx());
await p.evaluate(()=>document.querySelector('[data-pk="wxs0"]').scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/v176-switch.png'});
await p.click('[data-pk="wxs0"]');await p.waitForTimeout(300);
out.off=await p.evaluate(()=>({wxs:JSON.parse(localStorage.getItem('nextmove')).clk.rpg.wxs,cv:!!document.getElementById('cr-wx'),q:window.__wx()}));
await p.click('[data-pk="wxs1"]');await p.waitForTimeout(300);out.sndSwitch=await p.evaluate(()=>!!document.querySelector('[data-pk="wxa1"]')&&document.querySelector('[data-pk="wxa0"]').getAttribute('aria-checked'));await p.click('[data-pk="wxa1"]');await p.waitForTimeout(200);
// close menu
await p.keyboard.press('Escape').catch(()=>{});await p.waitForTimeout(300);
await p.evaluate(()=>document.getElementById('cr-back').click());await p.waitForTimeout(1500);
await p.evaluate(()=>window.__wxF(1));await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(2500);out.backOn=await p.evaluate(()=>({wxa:JSON.parse(localStorage.getItem('nextmove')).clk.rpg.wxa,bag:document.getElementById('cr-bag').hidden,sheet:document.getElementById('bwg-sheet').hidden,q:window.__wx()}));
// reduced motion
const c2=await b.newContext({viewport:{width:412,height:917},reducedMotion:'reduce',serviceWorkers:'block'});const p2=await c2.newPage();await p2.goto('http://localhost:8777/?qa');await p2.waitForTimeout(300);
await p2.evaluate((s)=>localStorage.setItem('nextmove',s),await p.evaluate(()=>localStorage.getItem('nextmove')));await p2.goto('http://localhost:8777/?qa#wrap');await p2.waitForTimeout(1800);out.rm=await p2.evaluate(()=>({q:window.__wx(),cv:!!document.getElementById('cr-wx')}));
// leaving the game stops it
await p.click('#bw-stage .bwg-top [data-go-toys]').catch(()=>{});await p.waitForTimeout(500);out.left=await p.evaluate(()=>window.__wx());
console.log(JSON.stringify(out,null,0));console.log('ERRS',JSON.stringify(errs));await b.close();})();
