const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(900);
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));const iso=(o)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString('en-CA')};
S.hx=[];S.pc=[];const B=[[-170,3,7],[-120,2,5],[-60,3,6],[-20,2,6],[-3,1,5],[-1,3,7]];
for(const [o,body,pain] of B){S.hx.push({d:iso(o),at:Date.now()+o*864e5,body,fuel:2,pain,head:[]});}
for(const [o,p,a,s,m,t] of [[-60,6,7,5,4,4],[-20,4,5,4,4,4],[-3,5,6,4,4,4],[-1,7,6,5,4,4]])S.pc.push({d:iso(o),at:Date.now()+o*864e5,p,act:a,slp:s,mood:m,str:t});
S.pf=[{d:iso(-60),at:1,where:['upback'],feel:['ache'],k:'stiff'},{d:iso(-20),at:2,where:['upback','legs'],feel:['tight'],k:'stiff'},{d:iso(-3),at:3,where:['feet'],feel:['nerve'],k:'nerve'},{d:iso(-1),at:4,where:['upback','lowback'],feel:['ache'],k:'spasm'}];S.clk=S.clk||{};S.clk.gob=S.clk.gob||{};S.clk.gob.intro={"xmas-2026-12-01":1};
localStorage.setItem('nextmove',JSON.stringify(S));});
await p.reload();await p.waitForTimeout(700);await p.evaluate(()=>location.hash='#hx');await p.waitForTimeout(900);
await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});
await p.click('[data-hxr="180"]');await p.waitForTimeout(500);
console.log(await p.evaluate(()=>document.querySelector('.hx-sum').textContent.slice(0,400)));console.log(await p.evaluate(()=>{const s=document.querySelector('.hx-sum');return [s.previousElementSibling?.outerHTML.slice(0,200), typeof window.NMHealth, [...document.scripts].map(x=>x.src).filter(x=>/health/.test(x))]}));console.log(await p.evaluate(()=>[location.hash,document.body.dataset.view,!!document.querySelector('.hx-doc'),!!document.querySelector('[data-hxr]'),JSON.parse(localStorage.getItem('nextmove')).hx?.length]));await p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.remove()));const v=p.locator('#hx-viz');const n=await v.count();if(n){await v.screenshot({path:'/tmp/wq3/v172-viz.png'});await p.locator('.hv-c').last().screenshot({path:'/tmp/wq3/v172-map.png'});}
const txt=n?await v.innerText():null;
await p.emulateMedia({media:'print'});await p.evaluate(()=>document.body.classList.add('print-hx'));
await p.pdf({path:'/tmp/wq3/v172-print.pdf',format:'Letter',printBackground:true});
console.log(JSON.stringify({n,txt:txt&&txt.slice(0,400),errs}));await b.close();})();
