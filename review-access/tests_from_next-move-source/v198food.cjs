// v198: food tracker, guidance, scan lookup (mocked), weigh-in, daily check + history hooks
const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));p.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text().slice(0,200))});
await p.route('https://world.openfoodfacts.org/**',r=>{const u=r.request().url();if(u.includes('0000000000000'))return r.fulfill({json:{status:0}});r.fulfill({json:{status:1,product:{product_name:'Protein Shake Vanilla',brands:'Acme',serving_size:'1 bottle (325 ml)',serving_quantity:325,nutriments:{'energy-kcal_serving':160,proteins_serving:30,carbohydrates_serving:5,fat_serving:3}}}})});
p.setDefaultTimeout(4000);const w=(ms=300)=>p.waitForTimeout(ms);const r={};const shot=async(n)=>{await p.screenshot({path:'/tmp/v195/fd_'+n+'.png',fullPage:true});};
await p.goto('http://localhost:8777/');await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="health"]');await w();
r.row=await p.locator('.hb-row:has([data-food])').innerText();
await p.click('.hb-rec [data-food]');await w();r.introH=await p.locator('.fd h1').innerText();await shot('intro');
await p.click('[data-fdmode="cal"]');await w();
await p.fill('#fd-ft','6');await p.fill('#fd-in','0');await p.fill('#fd-wt','260');await p.fill('#fd-age','45');await p.fill('#fd-waist','46');
await p.click('[data-fdr="sex"][data-v="m"]');await w(150);await p.click('[data-fdr="goal"][data-v="lose"]');await w(150);
for(const k of ['walk','ms','glp'])await p.click(`[data-fdc="${k}"]`),await w(120);
r.keptVals=await p.inputValue('#fd-wt');await shot('setup');
await p.click('[data-fdsave]');await w();r.guideH=await p.locator('.fd h1').innerText();
r.guide=(await p.locator('.fd').innerText()).split('\n').filter(l=>/g a day|a day to hold|BMI|Waist|GLP-1|MS diet|Fiber|About \d/.test(l)).slice(0,12);
r.links=await p.locator('.fd a[target=_blank]').count();await shot('guide');
await p.click('[data-fdgsave]');await w();
await p.click('[data-fdgo="find"]');await w();await p.fill('#fd-q','chicken breast');await w();r.res=await p.locator('#fd-res .nd-t').allInnerTexts();
await p.locator('#fd-res [data-fdpick]').first().click();await w();await p.click('[data-fdm="1.5"]');await w(100);r.will=await p.locator('#fd-will').innerText();await shot('pick');
await p.click('[data-fdadd]');await w(400);
await p.click('[data-fdgo="label"]');await w();await p.fill('#fd-ln','Greek yogurt cup');await p.fill('#fd-lpr','15');await p.fill('#fd-lk','90');await p.click('[data-fdlsave]');await w();await p.click('[data-fdadd]');await w(400);
await p.click('[data-fdgo="scan"]');await w();r.scanMsg=await p.locator('.fd p.muted').first().innerText();
await p.fill('#fd-bc','0000000000000');await p.click('[data-fdlook]');await w(500);r.none=await p.locator('.fd-note').innerText();await shot('scan_none');
await w(4100);await p.fill('#fd-bc','0123456789012');await p.click('[data-fdlook]');await w(600);r.scanned=await p.locator('.fd h1').innerText();await p.click('[data-fdadd]');await w(400);
r.usual=await p.locator('[data-fdus]').allInnerTexts();await p.locator('[data-fdus]').first().click();await w(300);
r.tot=await p.locator('.fd-tot').innerText();r.logN=await p.locator('.fd-log li').count();await shot('home');
// remove + undo-less check
await p.locator('[data-fddel]').last().click();await w(300);r.logN2=await p.locator('.fd-log li').count();
// weigh-in with history
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));const d=(n)=>{const x=new Date();x.setDate(x.getDate()-n);return x.toLocaleDateString('en-CA')};S.food.wt=[[35,266],[28,265],[21,263.5],[14,262.4],[8,261]].map(([n,lb])=>({d:d(n),lb}));localStorage.setItem('nextmove',JSON.stringify(S))});
await p.reload();await w(700);await p.click('#hc-wrap [data-hc="ok"]',{timeout:1500}).catch(()=>{});
await p.click('.tabs [data-view="health"]');await w();r.row2=await p.locator('.hb-row:has([data-food])').innerText();
// daily check: food line + weigh-in due
await p.click('.hb-rec [data-dc]');await w();
for(let i=0;i<30;i++){if(await p.locator('.fd-dcl').count()&&!r.dcl){r.dcl=await p.locator('.fd-dcl').innerText();await shot('dc_food');}const n=p.locator('[data-dcnext]');if(await n.count()){await n.first().click();await w(150);}else{const m=p.locator('[data-dcmood="4"]');if(await m.count()){await m.click();await w(200);break;}const sk=p.locator('[data-dca="skin"][data-v="ok"]');if(await sk.count()){await sk.click();await w(150);}}}
r.dcWt=await p.locator('[data-food-wt]').count();await shot('dc_done');
await p.click('[data-food-wt]');await w();r.wtH=await p.locator('.fd h1').innerText();r.trend=await p.locator('.fd-card p').first().innerText();
await p.fill('#fd-lb','259.6');await p.click('[data-fdwsave]');await w();await shot('wt');
await p.click('[data-fdback]');await w();r.backTo=await p.locator('h1').first().innerText();
// history
await p.click('[data-dcend]');await w();await p.click('[data-go-hx]');await w();
r.hx=await p.locator('.fd-hx').innerText();await p.locator('.fd-hx').screenshot({path:'/tmp/v195/fd_hx.png'});
r.sum=(await p.locator('#hx-sum').innerText()).split('\n').filter(l=>/Food log|Weight:/.test(l));
// eating disorder mode hides calories
await p.click('.tabs [data-view="health"]');await w();await p.click('.hb-rec [data-food]');await w();await p.click('[data-fdgo="setup"]');await w();await p.click('[data-fdc="ed"]');await w(150);await p.click('[data-fdsave]');await w();
r.ed=(await p.locator('.fd').innerText()).match(/Calories|BMI/g);await p.click('[data-fdgsave]');await w();r.edHome=await p.locator('.fd-tot').innerText();r.edWt=await p.locator('.fd-wtc').count();
console.log(JSON.stringify(r,null,1),'errs',JSON.stringify(errs));await b.close();})();
