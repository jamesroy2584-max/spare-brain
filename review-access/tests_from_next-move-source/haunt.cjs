const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
const txt=()=>p.$eval('#cr-ev',e=>e.innerText.replace(/\s+/g,' '));
await seed({on:true,fl:6,best:20,top:20,gold:500,atk:true,seen:Date.now(),sto:true,hp:null,evP:{k:'h_moth',ri:0,ord:[0,1,2]}});
o.m1=await txt();o.face=!!await p.$('.cr-ev-face svg');await p.screenshot({path:'/tmp/wq3/h1.png'});
await p.click('[data-ev="0"]');await p.waitForTimeout(200);o.m2=await txt();await p.screenshot({path:'/tmp/wq3/h2.png'});
await p.click('[data-ev="2"]');await p.waitForTimeout(200);o.m3=await txt();await p.click('[data-ev="go"]');await p.waitForTimeout(200);
o.hz=(await R()).hz;
// doll game
await seed({evP:{k:'h_doll2',ri:0,ord:[0,1,2]}});await p.click('[data-ev="1"]');await p.waitForTimeout(200);o.doll=await txt();await p.click('[data-ev="go"]');
// butler tip
await seed({evP:{k:'h_butler',ri:0,ord:[0,1,2]}});o.b1=await txt();await p.click('[data-ev="1"]');await p.waitForTimeout(200);o.b2=await txt();await p.click('[data-ev="go"]');
// fight
await seed({evP:{k:'h_wraith',ri:0,ord:[0,1,2]}});await p.click('[data-ev="2"]');await p.waitForTimeout(200);o.w=await txt();await p.click('[data-ev="go"]');await p.waitForTimeout(300);
let met=null;for(let i=0;i<80;i++){const f=await p.$('.bw-b.foe');if(f){const s=await p.$eval('#bw-say',e=>e.textContent);if(/followed you/.test(s)){met=s;await p.screenshot({path:'/tmp/wq3/h3.png'});}await f.dispatchEvent('pointerdown');await p.waitForTimeout(25);continue;}const el=await p.$('#bw-grid .bw-b:not(.pp)');if(!el)break;await el.dispatchEvent('pointerdown');await p.waitForTimeout(25);const s=await p.$eval('#bw-say',e=>e.textContent);if(/Candlewraith is out/.test(s)){o.kill=s;break;}if(/followed you/.test(s))met=s;}
o.met=met;const r=await R();o.hk=r.hk;
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);o.bag=await p.$eval('#cr-bag',e=>(e.innerText.match(/Haunted encounters[\s\S]{0,260}/)||[''])[0]);
await p.$eval('#cr-bag',e=>[...e.querySelectorAll('h3')].find(h=>/Haunted/.test(h.textContent)).scrollIntoView());await p.screenshot({path:'/tmp/wq3/h4.png'});
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
