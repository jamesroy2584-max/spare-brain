const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).clk.rpg);
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
r.hud=await p.$eval('#cr-hud',e=>e.innerText.replace(/\s+/g,' '));
// clear floor 1 fully: pop everything, then tap foes until gone
async function clearFloor(){for(let k=0;k<400;k++){const left=await p.$$('#bw-grid .bw-b:not(.pp)');const foe=await p.$('#bw-grid .bw-b.foe');if(!left.length&&!foe)break;await p.dispatchEvent(foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(15);}await p.waitForTimeout(1200);}
await p.dispatchEvent('#bw-grid .bw-b','pointerdown');await p.waitForTimeout(50);
// make a foe visible for a screenshot
for(let i=0;i<48;i++){if(await p.$('.bw-b.foe'))break;await p.dispatchEvent(`#bw-grid .bw-b:not(.pp)`,'pointerdown');await p.waitForTimeout(20);}
r.foeLabel=await p.$eval('.bw-b.foe',e=>e.getAttribute('aria-label')).catch(()=>null);
await p.waitForTimeout(500);await p.screenshot({path:'/tmp/wq3/v84_fight.png'});
await clearFloor();let s=await st();r.fl2=s.fl;r.gold1=s.gold;r.kills=s.kills;
for(let f=0;f<3;f++)await clearFloor();s=await st();r.fl5=s.fl;r.gold5=s.gold;
// shop
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));});
await p.click('[data-cr="shop"]');await p.waitForTimeout(200);r.shopOpen=!(await p.$eval('#cr-shop',e=>e.hidden));
await p.evaluate(()=>{CRtest=1});
// give gold via state and repaint
await p.evaluate(()=>{});
r.shopTxt=(await p.$eval('#cr-shop',e=>e.innerText)).slice(0,120).replace(/\s+/g,' ');
const canBuy=await p.$('[data-buyw]:not([disabled])');if(canBuy){await canBuy.click();await p.waitForTimeout(200);}
s=await st();r.own=s.own;r.eq=s.eq;
await p.screenshot({path:'/tmp/wq3/v84_shop.png'});
await p.click('[data-cr="bag"]');await p.waitForTimeout(200);r.bagOpen=!(await p.$eval('#cr-bag',e=>e.hidden));r.shopHidden=await p.$eval('#cr-shop',e=>e.hidden);
r.sprites=await p.$$eval('#cr-bag .cr-spr',x=>x.length);
await p.$eval('#cr-bag',e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/wq3/v84_bag.png'});
// boss + prestige + chest via direct state edits
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));Object.assign(S.clk.rpg,{atk:false,fl:10,best:25,gold:99999,seen:Date.now()-2*864e5,chest:0});localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('about:blank');await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
r.chestBtn=!!(await p.$('[data-cr="chest"]'));if(r.chestBtn){await p.click('[data-cr="chest"]');await p.waitForTimeout(200);}r.chestSay=await p.$eval('#bw-say',e=>e.textContent);
console.log(JSON.stringify(r));console.log(await p.evaluate(()=>[JSON.stringify(JSON.parse(localStorage.getItem("nextmove")).clk.rpg),document.querySelectorAll("#bw-grid .bw-b").length,document.querySelectorAll("#bw-grid .pp").length,location.hash]));for(let i=0;i<48;i++){if(await p.$('.bw-b.boss'))break;await p.dispatchEvent(`#bw-grid .bw-b:not(.pp)`,'pointerdown');await p.waitForTimeout(10);}
r.boss=await p.$eval('.bw-b.boss',e=>e.getAttribute('aria-label')).catch(()=>null);
await p.waitForTimeout(400);await p.$eval('#bw-grid',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/v84_boss.png'});
// buy everything
await p.click('[data-cr="shop"]');for(let i=0;i<40;i++){const x=await p.$('#cr-shop button:not([disabled])');if(!x)break;await x.click();await p.waitForTimeout(30);}
s=await st();r.ownAll=s.own;r.up=s.up;
await clearFloor();s=await st();r.afterBoss=[s.fl,s.tro];
await p.click('[data-cr="bag"]');await p.waitForTimeout(100);if(await p.$('#cr-bag').then(e=>e.isHidden()))await p.click('[data-cr="bag"]');
await p.click('#cr-hud [data-cr="pr"]');await p.waitForTimeout(100);await p.click('[data-cr="prestige"]');await p.waitForTimeout(100);await p.click('[data-cr="prestige"]');await p.waitForTimeout(200);s=await st();r.prest=[s.pr,s.fl,s.gold,s.own,Object.keys(s.tr).length>0];
// just pop toggle
await p.click('[data-cr="off"]');await p.waitForTimeout(200);r.offHud=await p.$eval('#cr-hud',e=>e.innerText);r.offFoes=0;for(let i=0;i<48;i++){await p.dispatchEvent(`[data-bw="${i}"]`,'pointerdown');}r.offFoes=await p.$$eval('.bw-b.foe',x=>x.length);
await p.click('[data-cr="on"]');await p.waitForTimeout(200);r.onAgain=(await st()).on;
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
