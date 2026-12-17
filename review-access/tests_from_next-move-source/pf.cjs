const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});const o={};
const ov=()=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
const shot=async(n)=>{await p.screenshot({path:`/tmp/wq3/pf-${n}.png`,fullPage:true});};
const h1=()=>p.$eval('#main h1',e=>e.textContent);
await p.goto('http://localhost:8777/');await p.waitForTimeout(1000);
o.todayBtn=await p.$$eval('[data-go-pf]',e=>e.map(x=>x.textContent));await shot('today');
await p.click('[data-go-pf]');await p.waitForTimeout(300);o.s1=await h1();o.tab=await p.$eval('.tabs [aria-current]',e=>e.dataset.view).catch(()=>null);await shot('safe');
// flag path
await p.click('[data-pff="chest"]');await p.waitForTimeout(200);o.flag=await h1();o.flag911=!!await p.$('#main a[href="tel:911"]');await shot('flag');
await p.click('[data-pf="unflag"]');await p.waitForTimeout(200);
await p.click('[data-pf="next"]');await p.waitForTimeout(200);o.s2=await h1();
// hidden + scan
await p.click('[data-pf="hide"]');await p.waitForTimeout(200);o.hide=await h1();await p.click('[data-pfh="clench"]');await p.click('[data-pfh="ears"]');await shot('hide');
await p.click('[data-pf="scan0"]');await p.waitForTimeout(200);o.scan0=await h1();await shot('scan');
const ans=['no','yes','yes','yes','no','no','no','no','unsure','no','no','no','no'];
for(const a of ans){await p.click(`[data-pfs="${a}"]`);await p.waitForTimeout(80);}
o.afterScan=await h1();
await p.click('[data-pfe="tight"]');await p.click('[data-pfe="ache"]');await shot('feel');await p.click('[data-pf="next"]');await p.waitForTimeout(200);
await p.click('[data-pfc="stress"]');await p.click('[data-pfc="screen"]');await shot('clue');await p.click('[data-pf="next"]');await p.waitForTimeout(200);
o.num=await h1();await p.click('[data-pfp="5"]');await p.click('[data-pf="next"]');await p.waitForTimeout(200);
o.plan=await h1();o.planTxt=await p.$eval('#main',e=>e.innerText.replace(/\s+/g,' ').slice(0,700));
await p.click('.pf-why summary');await p.click('[data-pfd="0"]');await p.click('[data-pfd="1"]');await shot('plan');
o.alts=await p.$$eval('[data-pfk]',e=>e.map(x=>x.textContent));
await p.click('[data-pf="save"]');await p.waitForTimeout(300);
const S=await p.evaluate(()=>JSON.parse(localStorage.nextmove));o.pf=S.pf;o.pcLast=S.pc?.slice(-1);
await p.click('[data-pf="done"]');await p.waitForTimeout(300);o.backTo=await h1();
// follow-up: age the entry
await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.pf.at(-1).at-=30*60e3;localStorage.nextmove=JSON.stringify(S);});await p.reload();await p.waitForTimeout(900);
o.fu=await p.$eval('.pf-fu',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);await shot('fu');
await p.click('[data-pfu="better"]');await p.waitForTimeout(200);o.fu2=await p.$eval('.pf-fu',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
await p.click('[data-pfu="ok"]');
// second run: helped before shows
await p.click('[data-go-pf]');await p.waitForTimeout(200);await p.click('[data-pf="next"]');await p.click('[data-pfw="neck"]');await p.click('[data-pf="next"]');await p.click('[data-pfe="tight"]');await p.click('[data-pf="next"]');await p.click('[data-pf="next"]');await p.click('[data-pf="next"]');await p.waitForTimeout(200);
o.hb=await p.$eval('.pf-hb',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
// nerve + hot case
await p.goto('http://localhost:8777/#hurt');await p.waitForTimeout(900);o.hash=await h1();
await p.click('[data-pf="next"]');await p.click('[data-pfw="feet"]');await p.click('[data-pf="next"]');await p.click('[data-pfe="nerve"]');await p.click('[data-pf="next"]');await p.click('[data-pfc="hot"]');await p.click('[data-pf="next"]');await p.click('[data-pf="next"]');await p.waitForTimeout(200);o.nerveHot=await h1();
// hug
await p.goto('http://localhost:8777/#hurt');await p.waitForTimeout(900);await p.click('[data-pf="next"]');await p.click('[data-pfw="chest"]');await p.click('[data-pf="next"]');await p.click('[data-pfe="hug"]');await p.click('[data-pf="next"]');await p.click('[data-pf="next"]');await p.click('[data-pf="next"]');await p.waitForTimeout(200);o.hug=await h1();o.hug911=!!await p.$('#main a[href="tel:911"]');await shot('hug');
// back button steps
await p.click('#b-back');await p.waitForTimeout(200);o.backStep=await h1();
// health tab + doctor lines
await p.click('.tabs [data-view="health"]');await p.waitForTimeout(300);o.healthCard=await p.$eval('.pf-card h2',e=>e.textContent).catch(()=>null);await shot('health');
o.ov=await ov();
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
