const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1300,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ids=process.argv.slice(2);
await p.goto(`http://localhost:8777/sheet_tmp.html`);await p.evaluate(ids=>{document.querySelectorAll('.r').forEach(r=>{if(ids.length&&!ids.includes(r.querySelector('b').textContent))r.remove()})},ids);
await p.screenshot({path:`/tmp/fg/sel.png`,fullPage:true});
console.log(errs);await b.close();})();
