const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};const st=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).clk.rpg);
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
r.btn0=await p.$eval('[data-cr="ach"]',e=>e.innerText);
async function clearFloor(){for(let k=0;k<400;k++){const left=await p.$$('#bw-grid .bw-b:not(.pp)');const foe=await p.$('#bw-grid .bw-b.foe');if(!left.length&&!foe)break;await p.dispatchEvent(foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(15);}await p.waitForTimeout(1200);}
await clearFloor();
// live earn: set kills to 99, then beat a goblin -> Goblin problem
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.kills=99;S.clk.rpg.fl=1;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('about:blank');await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
await clearFloor();let s=await st();r.liveK100=!!s.ach.k100;r.sayHad=await p.$eval('#bw-say',e=>e.textContent);
// old save catch-up: give treasures/trophies, reload -> quiet awards
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));Object.assign(S.clk.rpg,{tr:{lint:6,clip:1,key:1,coupon:1,sock:2,crown:1},tro:{king:2,hag:1},best:12});localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('about:blank');await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);s=await st();r.ach=Object.keys(s.ach).sort();r.btn1=await p.$eval('[data-cr="ach"]',e=>e.innerText);
await p.click('[data-cr="bag"]');await p.waitForTimeout(150);
await p.click('[data-cr="ach"]');await p.waitForTimeout(200);r.open=!(await p.$eval('#cr-ach',e=>e.hidden));r.bagHidden=await p.$eval('#cr-bag',e=>e.hidden);
r.items=await p.$$eval('#cr-ach li',x=>x.length);r.got=await p.$$eval('#cr-ach li.cr-got',x=>x.length);r.bars=await p.$$eval('#cr-ach .cr-bar',x=>x.length);
r.heads=await p.$$eval('#cr-ach h3',x=>x.map(e=>e.innerText.replace(/\s+/g,' ')));
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
await p.$eval('[data-cr="ach"]',e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/wq3/v85_ach.png'});
await p.$eval('#cr-ach h3:nth-of-type(2)',e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(300);await p.screenshot({path:'/tmp/wq3/v85_ach2.png'});
// prestige keeps achievements
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.best=20;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('about:blank');await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);await p.click('[data-cr="bag"]');await p.click('[data-cr="prestige"]');await p.click('[data-cr="prestige"]');await p.waitForTimeout(300);
s=await st();r.pr=s.pr;r.pr1=!!s.ach.pr1;r.keptK100=!!s.ach.k100;r.top=s.top;r.best=s.best;
await p.click('[data-cr="ach"]');await p.waitForTimeout(150);r.bagClosed=await p.$eval('#cr-bag',e=>e.hidden);
await p.click('#bw-gob');await p.waitForTimeout(150);r.achClosedByGob=await p.$eval('#cr-ach',e=>e.hidden);
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
