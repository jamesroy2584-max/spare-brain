const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});const o={};
const R=()=>p.evaluate(()=>window.__bwm.CR.st());
const W=(t=250)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:12,gold:900,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,fc:0,rs:{},wt:0,own:2,eq:2});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
o.hud={pill:!!await p.$('.cr-lvb'),rib:await p.$$eval('.cr-rb',e=>e.length),route:!!await p.$('.cr-route')};
await p.screenshot({path:'/tmp/wq3/pk-hud.png'});
// stats card
await p.click('.cr-lvb');await W();o.statsOpen=await p.$eval('#cr-ev',e=>!e.hidden&&e.textContent.includes('Oomph'));
await p.screenshot({path:'/tmp/wq3/pk-stats.png',fullPage:false});
const before=await p.evaluate(()=>window.__bwm.CR.PK.sv('oo'));const plus=await p.$('#cr-ev [data-pk^="st_oo"]');if(plus){await plus.click();await W();}
o.oo=[before,await p.evaluate(()=>window.__bwm.CR.PK.sv('oo'))];
await p.click('#cr-ev [data-pkgo]');await W();o.statsClosed=await p.$eval('#cr-ev',e=>e.hidden);
// door card
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.pk={t:'door',set:['treasure','merchant','elite']};window.__bwm.CR.PK.render();});await W(400);
o.doors=await p.$$eval('.cr-door',e=>e.length);await p.screenshot({path:'/tmp/wq3/pk-doors.png'});
await p.click('[data-pkd="treasure"]');await W(400);o.treasure={closed:await p.$eval('#cr-ev',e=>e.hidden),pk:await p.$$eval('.bw-b.pk',e=>e.length),say:await p.$eval('#bw-say',e=>e.textContent)};
await p.screenshot({path:'/tmp/wq3/pk-sheet.png'});
await p.dispatchEvent('.bw-b.pk','pointerdown');await W(400);o.chestCard=await p.$eval('#cr-ev',e=>!e.hidden&&e.textContent.slice(0,120));
await p.screenshot({path:'/tmp/wq3/pk-chest.png'});
await p.click('#cr-ev [data-pko="0"]');await W(300);o.chestRes=await p.$eval('#cr-ev',e=>e.textContent.slice(0,240));
await p.click('#cr-ev [data-pkgo]');await W(300);
// each peril scene
o.perils={};
for(const k of ['ladder','hole','beast','shrine','chest','mb']){
  const free=await p.evaluate(()=>{const f=[...document.querySelectorAll('#bw-grid .bw-b:not(.pp)')].map(x=>+x.dataset.bw);const m=window.__bwm.CR.qa().m;return f.filter(i=>!(i in m))[0];});
  await p.evaluate(([k,i])=>{const r=window.__bwm.CR.st();r.pk={t:'peril',k,sc:k,b:i,safe:false,m:1};window.__bwm.CR.PK.render();},[k,free]);await W(250);
  const opts=await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')));
  await p.screenshot({path:`/tmp/wq3/pk-${k}.png`});
  const pickI=k==='mb'?opts.findIndex(t=>/^Fight/.test(t)):opts.findIndex(t=>!t.includes('[x]'));
  await p.click(`#cr-ev [data-pko="${pickI}"]`);await W(300);
  let res=await p.$eval('#cr-ev',e=>e.hidden?'(closed)':e.textContent.slice(0,200));
  // second step cards (awake beast etc.)
  if(await p.$('#cr-ev:not([hidden]) [data-pko]')){await p.click('#cr-ev [data-pko="0"]');await W(300);res+=' >> '+await p.$eval('#cr-ev',e=>e.hidden?'(closed)':e.textContent.slice(0,160));}
  if(await p.$('#cr-ev:not([hidden]) [data-pkgo]')){await p.click('#cr-ev [data-pkgo]');await W(300);}
  o.perils[k]={opts,res};
}
// mini boss retreat
o.mbFoe=await p.evaluate(()=>window.__bwm.CR.qa&&document.querySelectorAll('#bw-grid .bw-b.foe').length);
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.hp=1;r.gold=1000;});
const fl0=(await R()).fl;
for(let i=0;i<60;i++){const st=await p.evaluate(()=>({f:document.querySelectorAll('#bw-grid .bw-b.foe').length,s:document.querySelector('#bw-say').textContent}));if(/wandered off/.test(st.s)){o.retreat=st.s;break;}const t=await p.$('#bw-grid .bw-b:not(.pp)');if(!t)break;await p.evaluate(()=>{window.__bwm.CR.st().hp=1});await t.dispatchEvent('pointerdown');await W(120);}
const r1=await R();o.afterRetreat={fl:r1.fl,fl0,gold:r1.gold};await W(1200);
// merchant + forge
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.mat={gl:20,sc:20,em:5,gm:2,tf:5};r.gold=2000;r.pk={t:'shop'};window.__bwm.CR.PK.render();});await W(300);
await p.screenshot({path:'/tmp/wq3/pk-shop.png'});o.shopOpts=await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')));
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.pk.v='forge';window.__bwm.CR.PK.render();});await W(300);
await p.screenshot({path:'/tmp/wq3/pk-forge.png'});
const m0=JSON.stringify((await R()).mat);const fb=await p.$('#cr-ev [data-pk="fgw"]:not([disabled])');if(fb){await fb.click();await W(300);}
o.forge={before:m0,after:JSON.stringify((await R()).mat),fg:JSON.stringify((await R()).fg)};
await p.click('#cr-ev [data-pkgo]');await W(300);
// Bag + shop panels
await p.evaluate(()=>document.querySelector('[data-cr="bag"]').click());await W(400);o.bag=await p.$eval('#cr-bag',e=>!e.hidden&&e.textContent.includes('Materials'));await p.screenshot({path:'/tmp/wq3/pk-bag.png'});
await p.evaluate(()=>document.querySelector('[data-cr="shop"]').click());await W(400);o.shop=await p.$eval('#cr-shop',e=>e.textContent.match(/Unlocks at floor \d+|[Ff]orge/g));
// door via afterFloor after clear, then strange stairs
await p.evaluate(()=>window.__bwm.CR.closeAll());await W(200);
await p.evaluate(()=>{window.__bwm.CR.st().pk=null;window.__bwm.CR.PK.afterFloor();});await W(300);o.after=await p.$$eval('.cr-door',e=>e.length);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
