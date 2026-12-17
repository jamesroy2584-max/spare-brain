const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);};
const txt=()=>p.$eval('#cr-ev',e=>e.innerText.replace(/\s+/g,' '));
await load();for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>JSON.parse(localStorage.nextmove||'{}').clk?.rpg);
await set({fl:5,best:5,gold:500,gs:0,sq:{s:4,c:0,end:'tri'},sf:null,evP:{k:'sf0',ri:0,ord:[0,1,2]}});await load();
o.q0=await txt();await p.click('#cr-ev [data-ev="0"]');o.q0res=await p.$eval('.cr-ev-res',e=>e.textContent);
// reload after choice: no double reward, shows result
await load();o.reloadRes=await p.$$eval('#cr-ev .cr-ev-res',a=>a.length);await p.click('[data-ev=go]');
let s=await st();o.sq0=s.sq;
await p.click('#cr-hud [data-cr=bag]');o.bag1=await p.$eval('.cr-q',e=>e.innerText.replace(/\s+/g,' '));await p.click('#cr-hud [data-cr=bag]');
// natural progression: clear floors (attacks off), count steps
await set({atk:false,evFl:-9});await load();
const seen=[];for(let f=0;f<40&&seen.length<12;f++){for(let k=0;k<400;k++){if(await p.$eval('#cr-ev',e=>!e.hidden))break;const foe=await p.$('#bw-grid .bw-b.foe');const left=await p.$$('#bw-grid .bw-b:not(.pp)');if(!left.length&&!foe)break;await p.dispatchEvent(foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(8);}await p.waitForTimeout(1300);
 if(await p.$eval('#cr-ev',e=>!e.hidden)){const k=(await st()).evP.k;seen.push(k);
  if(k==='sf3'){await p.click('#cr-ev [data-ev="1"]');o.q3txt=await txt();o.q3res=await p.$eval('.cr-ev-res',e=>e.textContent);await p.click('[data-ev=go]');await p.waitForTimeout(100);o.q4=await txt();await p.screenshot({path:'/tmp/wq3/feud.png'});o.hpBefore=(await st()); await p.click('#cr-ev [data-ev="0"]');o.q4res=await p.$eval('.cr-ev-res',e=>e.textContent);await p.click('[data-ev=go]');break;}
  else if(/^s[qf][0-9]$/.test(k)){await p.click('#cr-ev [data-ev="1"]');await p.click('[data-ev=go]');}
  else await p.click('[data-ev=skip]');}}
o.seen=seen;s=await st();o.sqEnd=s.sf;o.fsn=s.fsn;o.hud=await p.$eval('#cr-hud',e=>e.innerText.replace(/\s+/g,' ').slice(0,80));o.ach=s.ach&&s.ach.sq1;
await p.click('#cr-hud [data-cr=bag]');o.bagEnd=await p.$$eval('.cr-q',a=>a.map(e=>e.innerText.replace(/\s+/g,' ')));o.x=await p.$eval('.cr-q',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
delete o.hpBefore;console.log(JSON.stringify({o,errs},null,1));await b.close()})();
