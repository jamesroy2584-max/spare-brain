const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,dq:null,wg:null,fl:16,best:16,top:16,pr:0},x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/?qa#wrap');await W(1000);};
await seed({});
o.avail=await p.evaluate(()=>window.__bwm.CR.st()&&null);
o.rolls=await p.evaluate(()=>{const C=window.__bwm.CR,r=C.st();const n={};for(let i=0;i<600;i++){r.dq=null;r.pk=null;C.PK.afterFloor();(r.pk?.set||[]).filter(k=>/^w2_|haunt/.test(k)).forEach(k=>n[k]=(n[k]||0)+1);}r.pk=null;r.dq=null;return n;});
const ids=['cellar','green','attic','xmas','ny'];o.w={};
for(const id of ids){
 await p.evaluate((id)=>{const C=window.__bwm.CR,r=C.st();r.wg=null;r.pk={t:'door',set:['w2_'+id,'plain','rest']};C.PK.render();},id);await W(400);
 if(id==='cellar')await p.screenshot({path:'/tmp/wq3/v160-door.png'});
 const w={card:await p.$eval(`[data-pkd="w2_${id}"]`,e=>e.innerText.replace(/\s+/g,' ')).catch(e=>'NO CARD')};
 await p.click(`[data-pkd="w2_${id}"]`).catch(()=>{});await W(700);
 w.wg=await p.evaluate(()=>window.__bwm.CR.st().wg);w.ban=await p.$eval('.cr-ban',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
 w.foes=await p.evaluate(()=>Object.values(window.__bwm.CR.qa().m||{}));
 await p.screenshot({path:`/tmp/wq3/v160-${id}.png`});
 const g0=await p.evaluate(()=>window.__bwm.CR.st().gold);
 for(let i=0;i<4;i++)await p.evaluate(()=>window.__bwm.CR.cleared());
 w.goldGain=(await p.evaluate(()=>window.__bwm.CR.st().gold))-g0;w.say4=await p.$eval('#bw-say',e=>e.textContent);w.fl=await p.evaluate(()=>window.__bwm.CR.st().wg?.fl);
 w.boss5=await p.evaluate(()=>{const C=window.__bwm.CR;C.reset();C.center?.();return null;});
 await p.evaluate(()=>{const r=window.__bwm.CR.st();const d=window.GOB?.WINGS2?.BY?.[r.wg.id];});
 o.w[id]=w;
 await p.evaluate(()=>{const C=window.__bwm.CR,r=C.st();C.cleared();});w.after=await p.evaluate(()=>[window.__bwm.CR.st().wg,window.__bwm.CR.st().wx]);
}
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
