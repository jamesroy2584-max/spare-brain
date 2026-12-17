const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(1500);
await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});await p.click('.tabs [data-view=tools]');await p.click('[data-tool=more]');
await p.waitForTimeout(800);
const t=await p.evaluate(()=>{const m=[...document.querySelectorAll('p')].find(x=>/Version Dec/.test(x.textContent));if(m)m.scrollIntoView({block:'center'});return m?m.textContent:null});
await p.waitForTimeout(300);await p.screenshot({path:'/tmp/wq3/v170.png'});
console.log(JSON.stringify({t,errs}));await b.close();})();
