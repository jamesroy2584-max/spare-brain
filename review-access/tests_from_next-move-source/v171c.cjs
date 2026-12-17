const {chromium}=require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const imgs=()=>fs.readFileSync('/tmp/sv.log','utf8').split('\n').filter(l=>/GET \/img\/.* 200/.test(l)).length;
async function waitReady(){await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});await p.click('.tabs [data-view=tools]');await p.click('[data-tool=more]');for(let i=0;i<120;i++){const t=await p.innerText('#m-off');if(/Ready offline/.test(t))return t.split('\n')[0];await p.waitForTimeout(500);}return 'TIMEOUT';}
await p.goto('http://localhost:8778/');await p.waitForTimeout(800);
const r1=await waitReady();await p.waitForTimeout(12000);fs.writeFileSync('/tmp/sv/app.js',fs.readFileSync('/home/user/workspace/wdidn/public/app.js','utf8'));const n1=imgs();
fs.writeFileSync('/tmp/sv/sw.js',fs.readFileSync('/home/user/workspace/wdidn/public/sw.js','utf8'));
for(let k=0;k<3;k++){try{await p.goto('http://localhost:8778/');}catch(e){}await p.waitForTimeout(2000);}
const t0=Date.now();const r2=await waitReady();const n2=imgs();
const keys=await p.evaluate(()=>caches.keys());
console.log(JSON.stringify({r1,n1,r2,n2,newImgFetches:n2-n1,secs:(Date.now()-t0)/1000,keys,errs}));await b.close();})();
