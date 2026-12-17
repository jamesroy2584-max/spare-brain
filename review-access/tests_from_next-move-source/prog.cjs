const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/#move');await p.waitForTimeout(600);const r={};await p.click('#fx-all summary');await p.waitForTimeout(200);
r.tracks=await p.$$eval('[data-ptrack]',a=>a.length);await p.locator('.fx-plan').screenshot({path:'/tmp/wq3/prog_pick.png'});
await p.click('[data-ptrack="stand"]');await p.waitForTimeout(200);
r.h=await p.innerText('.fx-plan h2');r.moves=await p.$$eval('[data-pmv]',a=>a.map(x=>x.innerText.replace(/\n/g,' | ')));
await p.locator('.fx-plan').screenshot({path:'/tmp/wq3/prog_w1.png'});
// open first move, tap mode quick: set amt? just use tap mode and End set twice
await p.click('[data-pmv="sit2stand"]');r.banner=await p.innerText('.fx-pb');r.back=await p.innerText('#fx-list');
await p.click('[data-fxpace="0"]');
for(let s=0;s<2;s++){await p.click('#fx-go');for(let i=0;i<5;i++)await p.click('#fx-tap');await p.click('#fx-end');await p.waitForTimeout(150);if(s===0)await p.click('#fx-skip');}
r.ph=await p.$eval('.fx-run',e=>e.className);await p.click('#fx-fin');await p.waitForTimeout(200);
r.chk=await p.$$eval('.fx-pl li.ok',a=>a.length);
await p.click('[data-pchk="wallpush"]');r.chk2=await p.$$eval('.fx-pl li.ok',a=>a.length);r.fin=await p.innerText('#fx-pfin');
await p.click('#fx-pfin');await p.waitForTimeout(200);r.h2=await p.innerText('.fx-plan h2');r.bar=await p.$$eval('.fx-pbar i.on',a=>a.length);
// jump to week 3 to verify scaling
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.fit.prog.n=6;localStorage[k]=JSON.stringify(S);});await p.goto("http://localhost:8777/?a=1#move");await p.waitForTimeout(600);r.h3=await p.innerText('.fx-plan h2');r.w3=await p.$$eval('[data-pmv] .fx-m',a=>a.map(x=>x.textContent));
await p.click('.fx-pmore summary');await p.click('#fx-prep');await p.waitForTimeout(200);r.rep=await p.innerText('.fx-plan h2');
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.fit.prog.n=12;localStorage[k]=JSON.stringify(S);});await p.goto("http://localhost:8777/?a=2#move");await p.waitForTimeout(600);r.end=await p.innerText('.fx-plan h2');await p.click('#fx-pagain');r.again=await p.innerText('.fx-plan h2');
console.log(r,errs);
const ok=r.tracks===6&&r.h.includes('Week 1, session 1')&&r.moves[0].includes('2 × 5')&&r.banner.includes('week 1')&&r.ph.includes('done')&&r.chk===1&&r.chk2===2&&r.h2.includes('session 2')&&r.bar===1&&r.h3.includes('Week 3, session 1')&&r.w3[0].startsWith('3 × 7')&&r.rep.includes('Week 2, session 1')&&r.end.includes('All 4')&&r.again.includes('Week 4, session 1')&&!errs.length;
console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
