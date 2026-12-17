const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:8777/';const r={};await p.goto(U);await p.waitForTimeout(600);
r.hcBtn=await p.$('[data-hc]')!==null;await p.screenshot({path:'/tmp/wq3/v78_checkin.png'});
await p.click('[data-hc]');await p.waitForTimeout(300);r.hcView=await p.$$eval('[data-gf="isit"][aria-pressed="true"]',x=>x.length);r.hcTiles=await p.$$eval('.g-sec.isit [data-guide]',x=>x.length);
// pet SOS
await p.click('#b-sos');await p.waitForTimeout(300);r.petBtn=await p.$('[data-tri="pet"]')!==null;await p.click('[data-tri="pet"]');await p.waitForTimeout(300);
r.petKids=await p.$$eval('.tri [data-guide]',x=>x.map(e=>e.dataset.guide));r.petTel=await p.$$eval('.tri a[href^="tel"]',x=>x.map(a=>a.getAttribute('href')));r.pet911=await p.$('.tri .tri-911')!==null;
await p.screenshot({path:'/tmp/wq3/v78_pet.png',fullPage:true});
await p.click('.tri [data-guide="petpoison"]');await p.waitForTimeout(300);r.petGuide=await p.$eval('h1',e=>e.textContent);
// mole
await p.click('[data-view="guides"]');await p.waitForTimeout(200);await p.click('[data-gf="isit"]');await p.waitForTimeout(200);await p.click('.g-sec.isit [data-guide="isitmole"]');await p.waitForTimeout(300);
r.c911=await p.$('.box.c911')!==null;
await p.setInputFiles('#mole-file','/tmp/wq/mole.jpg');await p.waitForTimeout(800);r.pic=await p.$('.mole-pic img')!==null;
await p.fill('#mole-where','left forearm');
for(const k of ['a','b','c','d','e','o','x']){await p.click(`[data-mq="${k}"][data-a="${k==='c'?'y':'n'}"]`);await p.waitForTimeout(60);}
r.verdict=await p.$eval('.mole-v',e=>e.className+' | '+e.textContent.trim().slice(0,120));
r.ask=await p.$eval('.mole-tool a.ask',a=>decodeURIComponent(a.href).slice(0,200));
await p.$eval('#mole-tool',e=>e.scrollIntoView());await p.screenshot({path:'/tmp/wq3/v78_mole.png'});
await p.click('#mole-save');await p.waitForTimeout(400);r.past=await p.$$eval('.mole-past li',x=>x.length);
r.stored=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));return [s.moles.length,s.moles[0].where,s.moles[0].img.length]});
await p.reload();await p.waitForTimeout(500);
r.c911other=await p.evaluate(()=>1);
await p.click('[data-view="guides"]');await p.waitForTimeout(200);await p.click('[data-gf="isit"]');await p.waitForTimeout(200);await p.click('.g-sec.isit [data-guide="isitmole"]');await p.waitForTimeout(300);
r.pastAfterReload=await p.$$eval('.mole-past li',x=>x.length);await p.$eval('.mole-past',e=>e.scrollIntoView());await p.screenshot({path:'/tmp/wq3/v78_past.png'});
p.on('dialog',d=>d.accept());await p.click('[data-mdel]');await p.waitForTimeout(300);r.afterDel=await p.$$eval('.mole-past li',x=>x.length);
await p.click('#g-back');await p.waitForTimeout(200);await p.click('.g-sec.isit [data-guide="isitdue"]');await p.waitForTimeout(300);r.c911due=await p.$('.box.c911')!==null;r.moleOnDue=await p.$('#mole-tool')!==null;
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
