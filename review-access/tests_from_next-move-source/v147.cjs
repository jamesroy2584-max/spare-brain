const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))errs.push(r.status()+' '+r.url())});const o={};
const R=()=>p.evaluate(()=>window.__bwm.CR.st());const W=(t=250)=>p.waitForTimeout(t);
const PK=(fn,a)=>p.evaluate(fn,a);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:25,best:30,gold:5000,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,own:3,eq:3});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await W(1000);
// locked doors, all locked
await PK(()=>{const r=window.__bwm.CR.st();r.mat={gl:0,sc:0,em:0,gm:0,tf:0};r.pk={t:'door',set:['vault','rubble','ledge']};window.__bwm.CR.PK.render();});await W(300);
o.locked=await p.$$eval('.cr-door',e=>e.map(x=>x.textContent.replace(/\s+/g,' ')+(x.disabled?' [x]':'')));
await p.screenshot({path:'/tmp/wq3/v147-locked.png'});
// vault by scrap
await PK(()=>{const r=window.__bwm.CR.st();r.mat.sc=3;window.__bwm.CR.PK.render();});await W(200);
o.vaultMat=await p.$eval('[data-pkd="vault"]',e=>e.textContent.replace(/\s+/g,' ')+(e.disabled?' [x]':''));
await p.click('[data-pkd="vault"]');await W(300);o.vaultRes=await p.$eval('#cr-ev',e=>e.textContent.replace(/\s+/g,' ').slice(0,300));o.scAfter=(await R()).mat.sc;
await p.click('#cr-ev [data-pkgo]');await W(300);
// grotto by stat
await PK(()=>{const s=window.__bwm.CR.PK.ps().s;s.hu=5;s.oo=5;s.hop=5;const r=window.__bwm.CR.st();r.pk={t:'door',set:['grotto','rubble','ledge']};window.__bwm.CR.PK.render();});await W(300);
o.unlocked=await p.$$eval('.cr-door',e=>e.map(x=>x.textContent.replace(/\s+/g,' ')+(x.disabled?' [x]':'')));
await p.screenshot({path:'/tmp/wq3/v147-unlocked.png'});
await p.click('[data-pkd="rubble"]');await W(300);o.rubble=await p.$eval('#cr-ev',e=>e.textContent.replace(/\s+/g,' ').slice(0,260));o.lad=(await R()).lad;
await p.click('#cr-ev [data-pkgo]');await W(300);
// new perils
o.perils={};
for(const k of ['bridge','trap','statue','bard']){
  const free=await PK(()=>{const f=[...document.querySelectorAll('#bw-grid .bw-b:not(.pp)')].map(x=>+x.dataset.bw);const m=window.__bwm.CR.qa().m;return f.filter(i=>!(i in m))[0];});
  await PK(([k,i])=>{const r=window.__bwm.CR.st();r.pk={t:'peril',k,sc:k,b:i,safe:false,ri:2,ord:[2,0,1]};window.__bwm.CR.PK.render();},[k,free]);await W(250);
  const opts=await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')));
  await p.screenshot({path:`/tmp/wq3/v147-${k}.png`});
  let res='';
  if(k==='statue'){ await PK(()=>{window.__bwm.CR.PK.ps().s.sm=5;window.__bwm.CR.PK.render();});await W(150);
    const o2=await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')));const hi=o2.findIndex(t=>/hint/.test(t));await p.click(`#cr-ev [data-pko="${hi}"]`);await W(200);
    res+='HINT>> '+(await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent+(x.disabled?' [x]':'')).join(' | ')))+' >> ';
    const ci=(await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent))).findIndex(t=>t==='Your age');await p.click(`#cr-ev [data-pko="${ci}"]`);await W(250);
  } else { await p.click(`#cr-ev [data-pko="${opts.findIndex(t=>!t.includes('[x]'))}"]`);await W(250);}
  res+=await p.$eval('#cr-ev',e=>e.hidden?'(closed)':e.textContent.replace(/\s+/g,' ').slice(0,240));
  if(await p.$('#cr-ev:not([hidden]) [data-pkgo]')){await p.click('#cr-ev [data-pkgo]');await W(250);}
  o.perils[k]={opts,res};
}
// mini bosses: spawn each, kill, check card
o.mb={};
for(const mk of ['ladle','duchess','bramble','rattle','wyrm','beast','ladle']){
  await PK(()=>window.__bwm.CR.closeAll&&0);
  const free=await PK(()=>{const f=[...document.querySelectorAll('#bw-grid .bw-b:not(.pp)')].map(x=>+x.dataset.bw);const m=window.__bwm.CR.qa().m;return f.filter(i=>!(i in m));});
  if(free.length<3){ await PK(()=>{window.__bwm.CR.st().pk=null;});}
  const m=['ladle','duchess','bramble','rattle','wyrm'].indexOf(mk);
  await PK(([mk,m,i])=>{const r=window.__bwm.CR.st();r.pk=mk==='beast'?{t:'peril',k:'beast',sc:'awake',b:i,safe:false}:{t:'peril',k:'mb',sc:'mb',b:i,safe:false,m};window.__bwm.CR.PK.render();},[mk,m,free[0]]);await W(200);
  const fi=(await p.$$eval('#cr-ev [data-pko]',e=>e.map(x=>x.textContent))).findIndex(t=>/^Fight/.test(t));await p.click(`#cr-ev [data-pko="${fi}"]`);await W(200);
  await p.click('#cr-ev [data-pkgo]');await W(250);
  for(let i=0;i<400;i++){const done=await PK(()=>{const r=window.__bwm.CR.st();r.hp=99;const el=document.querySelector('#bw-grid .bw-b.foe');if(!el)return true;window.__bwm.CR.tap(el);return false;});if(done)break;}
  await W(700);
  o.mb[mk+(o.mb[mk]?'2':'')]=await p.$eval('#cr-ev',e=>e.hidden?'(no card) '+document.querySelector('#bw-say').textContent:e.textContent.replace(/\s+/g,' ').slice(0,330));
  if(mk==='rattle')await p.screenshot({path:'/tmp/wq3/v147-mbcard.png'});
  if(await p.$('#cr-ev:not([hidden]) [data-pkgo]')){await p.click('#cr-ev [data-pkgo]');await W(400);}
}
o.mbw=(await R()).mbw;
// charms + polish
await PK(()=>{const r=window.__bwm.CR.st();r.pk=null;r.mat={gl:60,sc:30,em:20,gm:30,tf:10};r.rel={moon:1,watch:1};window.__bwm.CR.closeAll();});await W(200);
const hp0=await PK(()=>window.__bwm.CR.maxHp());
await PK(()=>document.querySelector('[data-cr="shop"]').click());await W(400);
for(const k of ['bead','locket','pillow']){await p.click(`[data-pk="chm_${k}"]`);await W(200);}
o.chm=(await R()).chm;
await p.click('[data-pk="chx_bead"]');await W(200);await p.click('[data-pk="chw_pillow"]');await W(200);o.chm2=(await R()).chm;o.hp=[hp0,await PK(()=>window.__bwm.CR.maxHp())];
await p.click('[data-pk="ru_moon"]');await W(200);await p.click('[data-pk="ru_moon"]');await W(200);o.rup=(await R()).rup;o.matAfter=(await R()).mat;
await PK(()=>document.querySelector('#cr-chh').scrollIntoView());await W(200);
await p.screenshot({path:'/tmp/wq3/v147-charms.png'});
await PK(()=>document.querySelector('#cr-chh').nextElementSibling.nextElementSibling.nextElementSibling.nextElementSibling?.scrollIntoView());await W(200);
await p.screenshot({path:'/tmp/wq3/v147-polish.png'});
// bag
await PK(()=>document.querySelector('[data-cr="bag"]').click());await W(400);
o.bagMb=await p.$$eval('.cr-mbl li',e=>e.map(x=>x.textContent.replace(/\s+/g,' ')));
await PK(()=>document.querySelector('.cr-mbl').scrollIntoView({block:'center'}));await W(200);await p.screenshot({path:'/tmp/wq3/v147-bag.png'});
o.ach=await PK(()=>{const r=window.__bwm.CR.st();return {mb1:!!r.ach.mb1,mb6:!!r.ach.mb6};});
o.tally=await p.$eval('.cr-tlt',e=>e.value);
// holiday stat choices
await PK(()=>window.__bwm.CR.closeAll());o.hs={};
for(const k of ['lore_xmas','hw1','hw2','hw3','pir1','pir2','wolf1','wolf2','wiz1','wiz2','fish1','fish2']){
  await PK((k)=>{const r=window.__bwm.CR.st();r.pk=null;r.evP={k,ri:1,ord:[0,1,2]};window.__bwm.CR.show();},k);await W(120);
  o.hs[k]=await p.$eval('#cr-ev .cr-stx',e=>e.textContent+(e.disabled?' [x]':'')).catch(()=>'NONE');
}
await PK(()=>{const s=window.__bwm.CR.PK.ps().s;Object.keys(s).forEach(k=>s[k]=5);const r=window.__bwm.CR.st();r.evP={k:'fish2',ri:1,ord:[0,1,2]};window.__bwm.CR.show();});await W(200);
await p.click('#cr-ev .cr-stx');await W(250);o.hsRes=await p.$eval('.cr-ev-res',e=>e.textContent);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
