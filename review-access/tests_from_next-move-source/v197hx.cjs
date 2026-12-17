// v197: daily health check in How you've been + doctor summary
const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
const go=async()=>{await p.click('.tabs [data-view="health"]');await w();await p.click('[data-go-hx]');await w();};
await go();r.empty=await p.locator('.dc-hx').innerText();
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));const d=(n)=>{const x=new Date();x.setDate(x.getDate()-n);return x.toLocaleDateString('en-CA')};
S.dc=[{d:d(3),at:1,meds:'yes',food:'both',pain:3,usual:'same',nw:[],skin:'ok',mood:4},{d:d(2),at:2,meds:'no',food:'drink',pain:6,usual:'worse',nw:['numb','balance'],skin:'red',mood:2},{d:d(1),at:3,meds:'yes',food:'both',pain:4,nw:[],skin:'skip',mood:3},{d:d(1),at:4,meds:'yes',food:'both',pain:2,nw:[],skin:'ok',mood:5}];localStorage.setItem('nextmove',JSON.stringify(S))});
await p.reload();await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await go();await p.locator('.dc-hx').scrollIntoViewIfNeeded();await w();
r.list=await p.locator('.dc-hx').innerText();await p.locator('.dc-hx').screenshot({path:'/tmp/v195/hx_dc.png'});
r.sum=(await p.locator('#hx-sum').innerText()).split('\n').filter(l=>/health check|flagged|^- 20/.test(l));
await p.click('.dc-hx [data-dc]');await w();r.intro=await p.locator('.dc h1').innerText();
for(let i=0;i<30;i++){const n=p.locator('[data-dcnext]');if(await n.count()){await n.first().click();await w(150);}else{const m=p.locator('[data-dcmood="3"]');if(await m.count()){await m.click();await w(200);break;}const sk=p.locator('[data-dca="skin"][data-v="ok"]');if(await sk.count()){await sk.click();await w(150);}}}
r.back=await p.locator('[data-dcend]').innerText();await p.click('[data-dcend]');await w();
r.after=await p.locator('h1').first().innerText();r.btnGone=await p.locator('.dc-hx [data-dc]').count();r.count=await p.locator('.dc-hx p.muted').first().innerText();
console.log(JSON.stringify(r,null,1),'errs',JSON.stringify(errs));await b.close();})();
