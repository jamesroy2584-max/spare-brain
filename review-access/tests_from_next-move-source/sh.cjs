const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const mk=async()=>{const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));return p;};
const A=await mk(),B=await mk();
await A.goto('http://localhost:8777/');await A.waitForTimeout(800);await A.click('.tabs [data-view="list"]');await A.waitForTimeout(300);
o.cardA=await A.$eval('.sh-card',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
await A.click('[data-sh-open]');await A.waitForTimeout(300);await A.screenshot({path:'/tmp/wq3/sh_setup.png'});
await A.fill('#sh-name','QA Home');await A.fill('#sh-me','Jay');await A.click('#sh-make');await A.waitForTimeout(2500);
const key=await A.evaluate(()=>JSON.parse(localStorage.nextmove).sh.key);o.key=!!key;
await A.fill('#sh-t','Milk');await A.press('#sh-t','Enter');await A.waitForTimeout(1500);
await A.fill('#sh-t','Call <b>plumber</b>');await A.press('#sh-t','Enter');await A.waitForTimeout(1500);
o.Aitems=await A.$$eval('.sh-row b',e=>e.map(x=>x.innerHTML));
await B.goto('http://localhost:8777/#join='+key);await B.waitForTimeout(2500);
await B.screenshot({path:'/tmp/wq3/sh_join0.png'});o.joinH=await B.$eval('h1',e=>e.textContent);await B.screenshot({path:'/tmp/wq3/sh_join.png'});
await B.fill('#sh-me','Ris');await B.click('#sh-join');await B.waitForTimeout(3000);
o.Bitems=await B.$$eval('.sh-row b',e=>e.map(x=>x.textContent));
// live: A adds, B should see without reload
await A.waitForTimeout(1500);
await A.fill('#sh-t','Eggs');await A.press('#sh-t','Enter');await B.waitForTimeout(4000);
o.Blive=await B.$$eval('.sh-row b',e=>e.map(x=>x.textContent));
// B checks off milk, A sees
await B.check('.sh-row:has-text("Milk") input');await A.waitForTimeout(4000);
o.Adone=await A.$eval('details.grp',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
await A.screenshot({path:'/tmp/wq3/sh_list.png',fullPage:true});
// to my list
await B.click('.sh-row:has-text("Eggs") [data-sh-mine]');o.Bmine=await B.evaluate(()=>JSON.parse(localStorage.nextmove).tasks.some(t=>t.title==='Eggs'));
// list card
await B.click('.tabs [data-view="list"]');await B.waitForTimeout(500);o.cardB=await B.$eval('.sh-card',e=>e.innerText.replace(/\s+/g,' '));
// bad invite
const C=await mk();await C.goto('http://localhost:8777/#join=AAAAAAAAAAAAAAAAAAAAAAAA');await C.waitForTimeout(2500);o.bad=await C.$eval('h1',e=>e.textContent);
// leave
await A.click('#sh-leave');await A.waitForTimeout(300);await A.click('#confirm button:has-text("Leave")').catch(e=>o.leaveErr=e.message);await A.waitForTimeout(500);o.leftA=await A.evaluate(()=>!JSON.parse(localStorage.nextmove).sh);
o.key2=key;console.log(JSON.stringify({o,errs},null,1));await b.close();})();
