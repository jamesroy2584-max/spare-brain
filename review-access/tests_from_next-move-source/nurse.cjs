const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',timezoneId:'America/Chicago'});await ctx.addInitScript(fake('2026-11-28T10:00:00'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const S=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.click('.tabs [data-view="list"]');await p.waitForTimeout(300);await p.click('#t3-demo');await p.waitForTimeout(300);
const checkin=async(a)=>{await p.click('.tabs [data-view="brief"]').catch(()=>{});await p.waitForTimeout(200);const n=await p.$('#sr-new');if(n)await n.click();else await p.click('#b-resit');await p.waitForTimeout(200);
 for(const [k,v] of [['time',a.time],['fuel',a.fuel],['loc',a.loc],['body',a.body]]){await p.click(`.sr-o[data-k="${k}"][data-o="${v}"]`);await p.waitForTimeout(350);if(await p.$(`.sr-o[data-k="${k}"]`))await p.click('#sr-skip');await p.waitForTimeout(200);}
 if(a.pain!=null)await p.click(`[data-srp="${a.pain}"]`);for(const y of a.sym||[])await p.click(`.sr-o[data-k="sym"][data-o="${y}"]`);for(const h of a.head||[])await p.click(`.sr-o[data-k="head"][data-o="${h}"]`);if(a.sleep)await p.click(`.sr-o[data-k="sleep"][data-o="${a.sleep}"]`);
 for(const t of a.tags||[])await p.click(`.sr-t[data-t="${t}"]`);await p.click('#sr-finish2');await p.waitForTimeout(400);
 return p.$eval('.care-box',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);};

o.symChips=null;
o.c1=await checkin({time:60,fuel:2,loc:'home',body:2,sym:['sick','dizzy'],pain:3,sleep:2});
o.symSaved=(await S()).sitrep&&(await S()).sitrep.sym;
await p.click('.tabs [data-view="sitrep"]').catch(()=>{});await p.waitForTimeout(500);
o.nurse=await p.$eval('.nurse-card',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
o.btns=await p.$$eval('.nurse-card button,.nurse-card a',e=>e.map(x=>x.textContent.trim()));
await p.$eval('.nurse-card',e=>e.scrollIntoView({block:'center'})).catch(()=>{});await p.screenshot({path:'/tmp/wq3/nurse_card.png'});
await p.click('.nurse-card [data-sf-sym="dizzy"]').catch(e=>o.clickErr=e.message);await p.waitForTimeout(700);
o.sfOpen=await p.evaluate(()=>!!document.querySelector('.sf, #sf, [class*="sf-"]'));o.sfText=await p.evaluate(()=>document.body.innerText.slice(0,300).replace(/\s+/g,' '));
await p.screenshot({path:'/tmp/wq3/nurse_sf.png'});
o.c2=await checkin({time:60,fuel:3,loc:'home',body:1,pain:1,sleep:3});
await p.click('.tabs [data-view="sitrep"]').catch(()=>{});await p.waitForTimeout(400);o.nurseWhenFine=await p.$('.nurse-card').then(x=>!!x);
o.ver=await p.evaluate(()=>document.body.innerText.includes('(137)'));
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
