const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);await p.click('.tabs [data-view=list]');await p.click('#t3-demo');await p.waitForTimeout(200);
// check-ins with body but NO sleep; quick-log sleep ratings drive the sleep side
await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);const iso=(o)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString('en-CA')};S.hx=S.hx||[];S.trk={on:true,today:true,ask:true,use:{sleep:true},custom:[],log:[],ans:[],v90:1,v91:1};
for(let i=14;i>=1;i--){const bad=i%3===0;S.hx.push({d:iso(-i),at:Date.now()-i*864e5,fuel:2,body:bad?3:1,head:[]});S.trk.log.push({k:'sleep',at:Date.now()-i*864e5,d:iso(-i),a:{},v:bad?(i%2?1:2):(i%2?4:5)});}
S.trk.log.push({k:'sleep',at:Date.now()-2*864e5+1000,d:iso(-1),a:{},v:3});
localStorage.nextmove=JSON.stringify(S);});
await p.reload();await p.waitForTimeout(500);
await p.click('.tabs [data-view=health]');await p.click('[data-go-hx]');await p.waitForTimeout(300);
o.pat=await p.$$eval('.hx-pat li',a=>a.map(x=>x.textContent));
o.recent=await p.$$eval('.hx-list li',a=>a.slice(0,3).map(x=>x.innerText.replace(/\n/g,' ')));
o.sum=(await p.innerText('#hx-sum')).split('\n').filter(l=>/Sleep/.test(l));
await p.$eval('.hx-pat',e=>e.scrollIntoView());await p.screenshot({path:'/tmp/wq3/slpmerge.png'});
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
