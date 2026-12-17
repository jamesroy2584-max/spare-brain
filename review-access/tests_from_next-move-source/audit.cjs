const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:360,height:740},serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const t0=Date.now();await p.goto('http://localhost:8777/');await p.waitForLoadState('load');const load=Date.now()-t0;
const out={load};
const audit=async(name)=>{await p.waitForTimeout(300);out[name]=await p.evaluate(()=>{const ov=document.documentElement.scrollWidth>innerWidth+1;const small=[...document.querySelectorAll('button,a,input,[role=radio]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(r.height<36||r.width<36)&&getComputedStyle(e).visibility!=='hidden'}).map(e=>(e.innerText||e.getAttribute('aria-label')||e.id||e.className).slice(0,25));const noname=[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&!(e.innerText.trim()||e.getAttribute('aria-label'))).length;return {ov,small:[...new Set(small)].slice(0,8),noname,len:document.body.innerText.length}});};
await audit('sitrep');
for(const v of ['list','guides','dates','money','more']){const el=await p.$(`[data-view="${v}"]`);if(el){await el.click();await audit(v);}}
await p.goto('http://localhost:8777/?a=1#move');await audit('fit');
out.toastRole=await p.evaluate(()=>{const t=document.getElementById('toast');return t&&(t.getAttribute('role')||t.getAttribute('aria-live'))});
out.ls=await p.evaluate(()=>Object.keys(localStorage).map(k=>k+':'+localStorage[k].length));
console.log(JSON.stringify(out,null,1),errs);await b.close();})();
