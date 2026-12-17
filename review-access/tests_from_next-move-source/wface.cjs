const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
await p.evaluate(()=>{const g=document.querySelector('#bw-grid');const ks=['moth','doll','wraith','mirror','butler','ghost'];g.insertAdjacentHTML('afterbegin','<div id="tf" style="display:flex;flex-wrap:wrap;gap:6px;background:#222;padding:8px;grid-column:1/-1"></div>');});
const html=await p.evaluate(()=>0);
await p.addScriptTag({content:"(()=>{const G=window.NMGob();window.NMVisitors?.(G,()=>true);window.NMWing(G);document.querySelector('#tf').innerHTML=['moth','doll','wraith','mirror','butler','ghost'].map(k=>'<div style=\"width:110px;height:110px;background:#888;border-radius:50%\">'+G.face(k)+'</div>').join('');})()"});
await p.waitForTimeout(200);const el=await p.$('#tf');await el.screenshot({path:'/tmp/wq3/w-faces.png'});console.log(errs);await b.close()})();
