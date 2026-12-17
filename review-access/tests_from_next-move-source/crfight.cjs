const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>localStorage.nextmove&&JSON.parse(localStorage.nextmove).clk?.rpg);
o.hud1=await p.$eval('#cr-hud',e=>e.innerText.replace(/\s+/g,' '));o.prBtnEarly=!!await p.$('#cr-hud [data-cr=pr]');
await set({fl:15,best:15,hp:3,gold:500,seen:Date.now()});await load();
o.hud15=await p.$eval('#cr-hud',e=>e.innerText.replace(/\s+/g,' '));
// pop until knocked out
let ko=0;for(let i=0;i<300&&!ko;i++){const foe=await p.$('#bw-grid .bw-b.foe');const sel=foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)';if(!await p.$(sel)){await p.waitForTimeout(1300);continue;}await p.dispatchEvent(sel,'pointerdown');await p.waitForTimeout(15);ko=(await st()).ko;if(i%10===0&&(await st()).hp<=2&&!o.shotLow){o.shotLow=1;await p.screenshot({path:'/tmp/wq3/cr-low.png'});}}
o.koSay=await p.$eval('#bw-say',e=>e.textContent);let s=await st();o.afterKo=[s.ko,s.fl,s.hp,s.gold>=500];
await p.waitForTimeout(1400);o.freshSheet=await p.$$eval('#bw-grid .bw-b.pp',x=>x.length);
// off switch: no damage
await p.click('#cr-hud [data-cr=bag]');await p.click('[data-cr=atk0]');await p.waitForTimeout(100);o.bagOff=await p.$eval('#cr-bag',e=>e.innerText.includes('Nothing can knock you back'));
await set({hp:1});await load();for(let i=0;i<80;i++){const foe=await p.$('#bw-grid .bw-b.foe');const sel=foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)';if(!await p.$(sel))break;await p.dispatchEvent(sel,'pointerdown');await p.waitForTimeout(10);}
s=await st();o.offKo=s.ko;o.hudOffHp=await p.$('#cr-me')!==null;
// prestige panel
await set({atk:true,best:22,fl:22});await load();o.prReady=await p.$eval('#cr-hud [data-cr=pr]',e=>e.textContent);
await p.click('#cr-hud [data-cr=pr]');await p.waitForTimeout(150);o.prTxt=await p.$eval('#cr-pr',e=>e.innerText.replace(/\s+/g,' '));
await p.waitForTimeout(600);await p.screenshot({path:'/tmp/wq3/cr-pr.png'});
await p.click('[data-cr=prestige]');await p.click('[data-cr=prestige]');await p.waitForTimeout(200);s=await st();o.after=[s.pr,s.fl,s.hp];o.hudAfter=await p.$eval('#cr-hud',e=>e.innerText.replace(/\s+/g,' '));
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
