const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}T12:00:00').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const out={};
for(const [iso,k,keys] of [['2027-09-17','pirate',['pir1','pir2']],['2026-11-21','wolf',['wolf1','wolf2']],['2027-05-01','wiz',['wiz1','wiz2']],['2027-04-03','fishc',['fish1','fish2']]]){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.addInitScript(fake(iso));const p=await ctx.newPage();p.on('pageerror',e=>errs.push(k+': '+e.message));const o=out[k]={};
 const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
 const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
 const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);};
 await load();for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>JSON.parse(localStorage.nextmove||'{}').clk?.rpg);
 o.season=await p.evaluate(()=>{const G=window.NMGob();window.NMVisitors(G,()=>true);return G.season()?.name;});
 for(const sk of [...keys,'lore_'+k]){await set({fl:5,best:5,gold:500,evP:{k:sk,ri:0,ord:[0,1,2]}});await load();o[sk]=await p.$eval('#cr-ev',e=>e.innerText.replace(/\s+/g,' ').slice(0,90));if(sk===keys[1])await p.screenshot({path:`/tmp/wq3/hol-${k}.png`});await p.click('#cr-ev [data-ev="0"]');o[sk+'_r']=await p.$eval('.cr-ev-res',e=>e.textContent);await p.click('[data-ev=go]');}
 // natural: should get a holiday story quickly; second-part requires first
 await set({fl:2,atk:false,evP:null,evFl:-9,jr:{}});await load();let got=null;
 for(let f=0;f<14&&!got;f++){for(let n=0;n<400;n++){if(await p.$eval('#cr-ev',e=>!e.hidden))break;const foe=await p.$('#bw-grid .bw-b.foe');const left=await p.$$('#bw-grid .bw-b:not(.pp)');if(!left.length&&!foe)break;await p.dispatchEvent(foe?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(8);}await p.waitForTimeout(1300);if(await p.$eval('#cr-ev',e=>!e.hidden)){got=(await st()).evP.k;}}
 o.natural=got;
 // boss floor shows holiday boss
 await set({fl:10,evP:null,atk:false});await load();o.boss=await p.$eval('#bw-grid',e=>e.querySelector('.bw-b.boss,[class*=boss]')?.getAttribute('aria-label')||'').catch(()=>'');
 if(k==='pirate')await p.screenshot({path:'/tmp/wq3/hol-boss.png'});
 await p.click('#cr-hud [data-cr=bag]');o.bag=await p.$eval('#cr-bag',e=>{const t=e.innerText;const i=t.indexOf('Holiday stories');return t.slice(i,i+140).replace(/\s+/g,' ');});
 if(k==='pirate'){ // face sheet
  await p.evaluate(()=>{const GOB=window.NMGob();window.NMVisitors(GOB,()=>true);const d=document.createElement('div');d.id='fs';d.style.cssText='position:fixed;inset:0;background:#111;z-index:9999;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:10px;color:#fff;font:12px sans-serif';d.innerHTML=['bilge','parrot','capn','pup','howl','moonwolf','owl','broom','prof','fstick','custard','trav'].map(k=>`<div style="text-align:center"><div style="width:84px;height:84px;margin:auto">${GOB.face(k)}</div>${GOB.by[k][1]}</div>`).join('');document.body.appendChild(d);});
  await p.screenshot({path:'/tmp/wq3/hol-faces.png'});}
 o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);await ctx.close();}
console.log(JSON.stringify({out,errs},null,1));await b.close()})();
