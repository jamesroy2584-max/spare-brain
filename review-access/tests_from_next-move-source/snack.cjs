const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>localStorage.nextmove&&JSON.parse(localStorage.nextmove).clk?.rpg);
await set({fl:10,best:10,hp:3,gold:500,atk:true,seen:Date.now()});await load();
o.noFoeSnack=!!await p.$('[data-cr=snack]');
for(let i=0;i<48&&!await p.$('.bw-b.boss');i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}
await p.waitForTimeout(300);o.btn=await p.$eval('[data-cr=snack]',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/snack.png'});
let s=await st();const g0=s.gold,h0=s.hp;await p.click('[data-cr=snack]');await p.waitForTimeout(150);s=await st();o.first=[h0,s.hp,g0-s.gold,s.snk];o.say=await p.$eval('#bw-say',e=>e.textContent);
await set({hp:2});await load();for(let i=0;i<48&&!await p.$('.bw-b.boss');i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}
await p.waitForTimeout(200);await p.click('[data-cr=snack]');await p.waitForTimeout(150);s=await st();o.second=[s.hp,s.snk];
await set({hp:2});await load();for(let i=0;i<48&&!await p.$('.bw-b.boss');i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}
o.thirdBtn=!!await p.$('[data-cr=snack]');
await set({hp:2,fl:11,gold:0});await load();for(let i=0;i<48&&!await p.$('.bw-b.foe');i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}
await p.waitForTimeout(200);o.broke=await p.$eval('[data-cr=snack]',e=>e.disabled).catch(()=>'none');o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
