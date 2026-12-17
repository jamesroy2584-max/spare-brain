const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await ctx.route('**/img/**',async r=>{await new Promise(x=>setTimeout(x,40));r.continue();});
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);
await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});await p.click('.tabs [data-view=tools]');await p.click('[data-tool=more]');
const seen=new Set();for(let i=0;i<90;i++){const t=await p.innerText('#m-off');const m=t.split('\n')[0];seen.add(m.slice(0,60));if(/Ready offline/.test(t))break;await p.waitForTimeout(1000);}
console.log(JSON.stringify({seen:[...seen].slice(0,6),n:seen.size,last:[...seen].pop(),errs}));await b.close();})();
