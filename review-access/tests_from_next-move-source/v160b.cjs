const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{if(!/dec5/.test(location.hash+localStorage.__d))return;const D=Date,T=new D(2026,11,5,12).getTime()-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+T]))}static now(){return D.now()+T}};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,dq:null,wg:null,fl:16,best:16,top:16,pr:0,dif:'gentle',atkP:99},x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/?qa#wrap');await W(1200);};
await seed({wg:{fl:5,id:'cellar'}});
o.m=await p.evaluate(()=>window.__bwm.CR.qa().m);
const bi=Object.entries(o.m).find(([,v])=>v==='boss')?.[0];
await p.dispatchEvent(`#bw-grid [data-bw="${bi}"]`,'pointerdown');await W(500);o.sayB=await p.$eval('#bw-say',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/v160-boss.png'});
o.taps=await p.evaluate(async(bi)=>{const C=window.__bwm.CR,e=document.querySelector(`#bw-grid [data-bw="${bi}"]`);C.st().own=C.WPN.length-1;C.st().eq=C.WPN.length-1;let n=0;for(;n<3000&&!C.st().tro.w_cellar;n++){C.st().hp=C.maxHp();C.tap(e);if(n%50==0)await new Promise(r=>setTimeout(r,20));}return n;},bi);
await W(500);o.tro=await p.evaluate(()=>window.__bwm.CR.st().tro);o.sayK=await p.$eval('#bw-say',e=>e.textContent);
await p.evaluate(()=>document.querySelector('[data-cr="bag"]')?.click());await W(400);
await p.evaluate(()=>[...document.querySelectorAll('#cr-bag h3')].find(h=>/Wing trophies/.test(h.textContent))?.scrollIntoView());await W(200);
await p.screenshot({path:'/tmp/wq3/v160-bag.png'});
o.wtro=await p.evaluate(()=>{const h=[...document.querySelectorAll('#cr-bag h3')].find(h=>/Wing trophies/.test(h.textContent));let t=h.textContent;let n=h.nextElementSibling;for(let i=0;i<3&&n;i++){t+=' | '+n.innerText.replace(/\s+/g,' ');n=n.nextElementSibling;}return t.slice(0,700);});
// faces grid
o.faces=await p.evaluate(()=>{const G=window.GOB||window.__GOB;return !!G;});
// dec5
await p.evaluate(()=>{localStorage.__d='dec5'});await seed({});
o.today=await p.evaluate(()=>new Date().toDateString());
o.rolls=await p.evaluate(()=>{const C=window.__bwm.CR,r=C.st();const n={};for(let i=0;i<300;i++){r.dq=null;r.pk=null;C.PK.afterFloor();(r.pk?.set||[]).filter(k=>/^w2_|haunt/.test(k)).forEach(k=>n[k]=(n[k]||0)+1);}r.pk=null;r.dq=null;return n;});
await p.evaluate(()=>{localStorage.removeItem('__d')});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
