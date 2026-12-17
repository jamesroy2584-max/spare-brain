const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const S=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:45,best:45,gold:99999,atk:true,seen:Date.now(),evP:null,sto:false,hp:undefined});localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);o.chips=await p.$$eval('[data-cr^="asn"]',e=>e.map(x=>x.textContent+':'+x.getAttribute('aria-checked')));
await p.click('[data-cr="asn50"]');await p.waitForTimeout(200);o.say=await p.$eval('#bw-say',e=>e.textContent);
await p.$eval('[data-cr="asn50"]',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/asnack-bag.png'});
await p.click('#cr-back');await p.waitForTimeout(300);
let saw=null,minHp=99,ko0=(await S()).ko||0;
for(let i=0;i<400&&!saw;i++){const el=await p.$('#bw-grid .bw-b:not(.pp)');if(!el){await p.waitForTimeout(900);continue;}await el.dispatchEvent('pointerdown');await p.waitForTimeout(40);const t=await p.$eval('#bw-say',e=>e.textContent);if(/^Auto-snack\. \+/.test(t))saw=t;const r=await S();if(r.hp!=null)minHp=Math.min(minHp,r.hp);}
const r=await S();o.saw=saw;o.asnN=r.asnN;o.minHp=minHp;o.ko=(r.ko||0)-ko0;o.gold=r.gold;
await p.screenshot({path:'/tmp/wq3/asnack.png'});
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
