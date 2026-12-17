const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
const go=async(d,tag)=>{const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(tag+': '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(tag+': '+m.text()));
 await p.clock.install({time:d});await p.goto('http://localhost:8777/?qa#garden');await p.clock.runFor(1500);return [ctx,p];};
const cases=[['jan_dawn',new Date(2027,0,10,7,20)],['jan_day',new Date(2027,0,10,12)],['jan_dusk',new Date(2027,0,10,17,50)],['jul_day',new Date(2027,6,10,13)],['jul_dusk',new Date(2027,6,10,20,30)],['jul_night',new Date(2027,6,10,23)],['nov_night',new Date(2026,10,29,22)]];
for(const [tag,d] of cases){const [ctx,p]=await go(d,tag);
 r[tag]=await p.evaluate(()=>({th:__gdn.g().th,ph:__gdn.thNow(),stage:document.querySelector('#g-stage').dataset.th,around:__gdn.around(),moon:__gdn.moon()[1]}));
 if(tag==='jul_dusk'||tag==='jan_dawn'){ for(const k of (tag==='jul_dusk'?['bat','dragonfly','hummer','fireflies']:['cardinal','deer','crane','fox'])) await p.evaluate(k=>__gdn.spawn(k),k); await p.clock.runFor(4000); await p.screenshot({path:`/tmp/wq3/gdn3_${tag}.png`});
   await p.click('#g-menu');await p.waitForTimeout(100);r[tag+'_chip']=await p.$eval('#g-th [aria-checked=true]',e=>e.textContent);await p.click('#g-tl-jr');await p.clock.runFor(300);await p.screenshot({path:`/tmp/wq3/gdn3_${tag}_jr.png`});r[tag+'_now']=await p.$eval('.g-now',e=>e.textContent.replace(/\s+/g,' '));}
 if(tag==='jan_day'){ // phase change while open
   await p.clock.fastForward(1000*60*60*5.8); await p.clock.runFor(31000); r.jan_later=await p.evaluate(()=>[__gdn.thNow(),document.querySelector('#g-stage').dataset.th,document.querySelector('#g-msg').textContent]);}
 await ctx.close();}
// hints
{const [ctx,p]=await go(new Date(2026,10,29,12),'h');r.hints=await p.evaluate(()=>__gdn.VIS().map(v=>v[0]+': '+v[3]));r.pick=await p.evaluate(()=>Array.from({length:40},()=>__gdn.pick()).filter((x,i,a)=>a.indexOf(x)===i));await ctx.close();}
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
