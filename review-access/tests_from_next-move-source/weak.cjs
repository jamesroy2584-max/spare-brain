const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={seen:0,used:0,expired:0};
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>localStorage.nextmove&&JSON.parse(localStorage.nextmove).clk?.rpg);
await set({fl:10,best:10,hp:99,atk:false,seen:Date.now()});await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
for(let i=0;i<48&&!await p.$('.bw-b.boss');i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}
// tap boss repeatedly; when weak appears: first time let it expire using pops elsewhere, second time tap it
for(let i=0;i<400&&await p.$('.bw-b.boss');i++){
  const w=await p.$('.bw-b.weak');
  if(w&&!o.seen){o.seen=1;o.label=await w.getAttribute('aria-label');o.badge=await p.$eval('.cr-wk',e=>e.textContent);o.say=await p.$eval('#bw-say',e=>e.textContent);await p.screenshot({path:'/tmp/wq3/weak.png'});
    for(let k=0;k<3;k++){if(await p.$('#bw-grid .bw-b:not(.pp)')){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(20);}}
    o.expired=await p.$('.bw-b.weak')?0:1;o.badgeGone=!await p.$('.cr-wk');continue;}
  if(w&&o.seen&&!o.used){const lbl=await w.getAttribute('aria-label');const hp0=+lbl.match(/([\d,]+) of/)[1].replace(/,/g,'');await w.dispatchEvent('pointerdown');await p.waitForTimeout(30);
    const fl=await p.$$eval('.cr-float.crit',a=>a.map(x=>x.textContent));o.weakFloat=fl.find(t=>/WEAK/.test(t))||fl;const now=await p.$eval('.bw-b.boss',e=>e.getAttribute('aria-label')).catch(()=>null);o.dmg=now?hp0-+now.match(/([\d,]+) of/)[1].replace(/,/g,''):'killed';o.used=1;continue;}
  await p.dispatchEvent('.bw-b.boss','pointerdown');await p.waitForTimeout(15);
  if(!o.normal){const fl=await p.$$eval('.cr-float',a=>a.map(x=>x.textContent));o.normal=fl.slice(-1)[0];}
}
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
