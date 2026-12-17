const { chromium } = require('/home/user/node_modules/playwright');
const AXE=require('fs').readFileSync('/home/user/node_modules/axe-core/axe.min.js','utf8');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const w=(ms=400)=>p.waitForTimeout(ms);const out={};
await p.goto('http://localhost:8777/?qa');await w(1200);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.addScriptTag({content:AXE});out.passes=await p.evaluate(async()=>(await axe.run(document)).passes.length);if(process.env.LIGHT){await p.evaluate(()=>document.documentElement.dataset.theme='light');}
const scan=async(n)=>{await w();out[n]=await p.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>({id:v.id,imp:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,3).map(x=>x.target.join(' ')+' | '+(x.failureSummary||'').split('\n')[1])})));};
await scan('sitrep');
for(const t of ['list','toys','fit','health','tools']){await p.click(`.tabs [data-view="${t}"]`);await scan(t);}
await p.locator('[data-tool="more"]').click();await scan('more');
await p.click('.tabs [data-view="tools"]');await w();await p.locator('[data-tool="guides"]').click();await scan('guides');
console.log(JSON.stringify(out,null,1));console.log('errs',JSON.stringify(errs));await b.close();})();
