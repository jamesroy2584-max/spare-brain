const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#move');await p.waitForTimeout(500);
await p.click('[data-ptrack="sstr"]');await p.waitForTimeout(300);
const r={h:await p.innerText('.fx-plan .eyebrow'),A:await p.$$eval('[data-pmv]',a=>a.map(x=>x.innerText.replace(/\n/g,' | ')))};
await p.screenshot({path:'/tmp/wq3/sstr_a.png'});
await p.click('#fx-pfin');await p.waitForTimeout(200);r.B=await p.$$eval('[data-pmv]',a=>a.map(x=>x.innerText.replace(/\n/g,' | ')));
await p.screenshot({path:'/tmp/wq3/sstr_b.png'});
console.log(r,errs);const ok=/seated strength/i.test(r.h)&&r.A.length===5&&r.B.length===5&&![...r.A,...r.B].some(x=>/Floor/.test(x))&&[...r.A,...r.B].every(x=>/Seated/.test(x))&&!errs.length;console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
