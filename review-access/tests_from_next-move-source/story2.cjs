const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);};
await load();for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>localStorage.nextmove&&JSON.parse(localStorage.nextmove).clk?.rpg);
// pending story persists across reload
await set({fl:4,gold:200,gs:2,evP:{k:'cart',ri:0,ord:[0,1,2]}});await load();
o.cardShown=await p.$eval('#cr-ev',e=>!e.hidden);o.gridHidden=await p.$eval('#bw-grid',e=>e.hidden);o.cartTxt=await p.$eval('#cr-ev',e=>e.innerText.replace(/\s+/g,' '));
await p.screenshot({path:'/tmp/wq3/story.png'});
await p.click('#cr-ev [data-ev="1"]');await p.waitForTimeout(100);o.res=await p.$eval('.cr-ev-res',e=>e.textContent);let s=await st();o.fsn=s.fsn;o.jr=s.jr;
await p.screenshot({path:'/tmp/wq3/story-res.png'});
await p.click('[data-ev=go]');await p.waitForTimeout(100);o.after=[await p.$eval('#cr-ev',e=>e.hidden),await p.$eval('#bw-grid',e=>e.hidden),(await st()).evP];
// riddle correct answer gives treasure
await set({evP:{k:'riddle',ri:1,ord:[2,0,1]}});await load();const btns=await p.$$eval('#cr-ev [data-ev]',a=>a.map(x=>x.textContent));o.riddleOpts=btns;const idx=btns.indexOf('A towel');await p.click(`#cr-ev [data-ev="${idx}"]`);o.riddleRes=await p.$eval('.cr-ev-res',e=>e.textContent);await p.click('[data-ev=go]');
// buff shows in hud and boosts damage
await set({evP:{k:'camp',ri:0,ord:[0,1,2]}});await load();await p.click('#cr-ev [data-ev="2"]');await p.click('[data-ev=go]');await p.waitForTimeout(100);o.chip=await p.$eval('.cr-bf',e=>e.textContent).catch(()=>null);s=await st();o.bf=s.bf;
// v136: stale evFl from an earlier dungeon must not block stories
await set({atk:false,evP:null,evFl:45,fl:2,pr:1,bf:null,sto:true,drs:false,pks:false});await load();
let got=0;for(let f=0;f<12&&!got;f++){for(let k=0;k<400;k++){if(await p.$eval('#cr-ev',e=>!e.hidden)){got=1;break;}const left=await p.$$('#bw-grid .bw-b:not(.pp)');const foe=await p.$('#bw-grid .bw-b.foe');if(!left.length&&!foe)break;await p.dispatchEvent(foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(10);}await p.waitForTimeout(1300);if(await p.$eval('#cr-ev',e=>!e.hidden))got=1;}
o.natural=got;if(got){o.natTitle=await p.$eval('#cr-ev h3',e=>e.textContent);if(await p.$('[data-ev=skip]'))await p.click('[data-ev=skip]');else{await p.click('#cr-ev [data-ev="1"]');await p.click('[data-ev=go]');}o.skipped=!(await st()).evP;}
// bag: journal + toggle off
await p.click('#cr-hud [data-cr=bag]');await p.waitForTimeout(100);o.bag=await p.$eval('#cr-bag',e=>{const t=e.innerText;const i=t.indexOf('Stairwell');return t.slice(i,i+220).replace(/\s+/g,' ');});
await p.click('[data-cr=sto0]');s=await st();o.off=s.sto;
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
