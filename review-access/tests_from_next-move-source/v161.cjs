const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{const d=localStorage.__d;if(!d)return;const D=Date,T=new D(d+'T12:00:00').getTime()-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+T]))}static now(){return D.now()+T}};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
const seed=async(x,d)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(([x,d])=>{if(d)localStorage.__d=d;else localStorage.removeItem('__d');const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,dq:null,wg:null,fl:16,best:16,top:16,pr:0},x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},[x,d]);await p.goto('http://localhost:8777/?qa#wrap');await W(1100);};
const roll=()=>p.evaluate(()=>{const C=window.__bwm.CR,r=C.st();const n={};for(let i=0;i<400;i++){r.dq=null;r.pk=null;C.PK.afterFloor();(r.pk?.set||[]).filter(k=>/^w2_|haunt/.test(k)).forEach(k=>n[k]=(n[k]||0)+1);}r.pk=null;r.dq=null;return n;});
o.dates={};
for(const d of ['2026-11-30','2027-02-10','2027-03-15','2027-03-25','2027-07-03','2027-09-17','2027-10-10','2027-11-21','2027-11-25','2026-12-05','2026-12-31','2027-06-01']){await seed({},d);o.dates[d]=JSON.stringify(await roll());}
// stale queued door: queue xmas door, then load on Dec 28
await seed({dq:[['w2_xmas','plain','rest'],['plain','rest','elite']]},'2026-12-28');o.stale=await p.evaluate(()=>{const C=window.__bwm.CR;C.PK.afterFloor();return JSON.stringify(C.st().pk?.set);});
await seed({},null);
o.order=await p.evaluate(()=>window.GOB?null:null);
const ids=await p.evaluate(()=>{const r=window.__bwm.CR.st();return null;});
const all=['cellar','green','attic','val','stp','eas','j4','pir','wlf','tks','xmas','ny'];o.w={};
for(const id of all){
 await p.evaluate((id)=>{const C=window.__bwm.CR,r=C.st();r.wg=null;r.pk={t:'door',set:['w2_'+id,'plain','rest']};C.PK.render();},id);await W(300);
 const w={card:await p.$eval(`[data-pkd="w2_${id}"]`,e=>e.innerText.replace(/\s+/g,' ')+' img:'+(e.querySelector('img')?.naturalWidth||0)).catch(e=>'NO CARD')};
 if(['val','j4','tks'].includes(id))await p.screenshot({path:`/tmp/wq3/v161-door-${id}.png`});
 await p.click(`[data-pkd="w2_${id}"]`).catch(()=>{});await W(500);
 w.ban=await p.$eval('.cr-ban',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 w.foes=[...new Set(await p.evaluate(()=>Object.values(window.__bwm.CR.qa().m||{})))].join(',');
 for(let i=0;i<4;i++)await p.evaluate(()=>window.__bwm.CR.cleared());
 w.say4=(await p.$eval('#bw-say',e=>e.textContent)).slice(0,140);
 await p.evaluate(()=>window.__bwm.CR.cleared());w.wx=await p.evaluate((id)=>window.__bwm.CR.st().wx?.[id],id);
 o.w[id]=w;}
await p.evaluate(()=>document.querySelector('[data-cr="bag"]')?.click());await W(400);
o.wtro=await p.evaluate(()=>{const h=[...document.querySelectorAll('#cr-bag h3')].find(h=>/Wing trophies/.test(h.textContent));h.scrollIntoView();return h.textContent+' | '+h.nextElementSibling.nextElementSibling.innerText.replace(/\s+/g,' ').slice(0,900);});
await W(200);await p.screenshot({path:'/tmp/wq3/v161-bag.png'});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
