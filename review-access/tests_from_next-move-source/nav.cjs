const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(e.message));
const V=()=>p.evaluate(()=>document.body.dataset.view);
await p.goto('http://localhost:8777/');await p.waitForTimeout(700);
await p.screenshot({path:'/tmp/wq3/n-today.png'});
o.backHidden=await p.$eval('#b-back',e=>e.hidden);
o.tabs=await p.$$eval('.tabs button',a=>a.map(x=>x.textContent.trim()));
// list with top3
await p.click('.tabs [data-view=list]');await p.waitForTimeout(200);
o.listEmpty3=!!await p.$('.top3');
await p.evaluate(()=>{});
// add demo via list? use t3-demo on list
const dm=await p.$('#t3-demo'); if(dm){await dm.click();await p.waitForTimeout(300);} o.listTop3=!!await p.$('.top3 .t3');o.fullListBtn=!!await p.$('.top3 [data-go=list]');
await p.screenshot({path:'/tmp/wq3/n-list.png'});
// back via history -> today
await p.goBack();await p.waitForTimeout(300);o.afterBack1=await V();
// check-in
await p.click('#sr-new');await p.click('.sr-o');await p.waitForTimeout(300);o.sq1=await p.$eval('.sr-top .muted',e=>e.textContent);
await p.goBack();await p.waitForTimeout(300);o.sqBack=await p.$eval('.sr-top .muted',e=>e.textContent);
await p.goBack();await p.waitForTimeout(300);o.cancelled=!!await p.$('#sr-new');
await p.click('#sr-new');for(let i=0;i<4;i++){await p.click('#sr-skip');await p.waitForTimeout(60);}await p.click('#sr-finish');await p.waitForTimeout(300);
o.plan=await V();o.resit2=!!await p.$('#b-resit2');o.home=!!await p.$('#b-home');
await p.screenshot({path:'/tmp/wq3/n-plan.png'});
// tabs
for(const t of ['toys','fit','health','tools']){await p.click(`.tabs [data-view=${t}]`);await p.waitForTimeout(250);o['v_'+t]=await V();await p.screenshot({path:`/tmp/wq3/n-${t}.png`});}
// toolbox -> money -> back
await p.click('[data-tool=money]');await p.waitForTimeout(200);o.money=await V();o.backShown=!(await p.$eval('#b-back',e=>e.hidden));
await p.click('#b-back');await p.waitForTimeout(200);o.backToTools=await V();
await p.click('[data-tool=guides]');await p.waitForTimeout(200);await p.click('[data-guide]');await p.waitForTimeout(200);o.guide=await V();
await p.goBack();await p.waitForTimeout(300);o.guideBack=await V();
await p.goBack();await p.waitForTimeout(300);o.guideBack2=await V();
// health guide
await p.click('.tabs [data-view=health]');await p.click('[data-guide]');await p.waitForTimeout(200);o.hTab=await p.$eval('.tabs [aria-current]',e=>e.dataset.view);
// toys dialog close by back
await p.click('.tabs [data-view=toys]');await p.waitForTimeout(200);const ct=await p.$('[data-clk]');await ct.click();await p.waitForTimeout(300);o.dlg=await p.$eval('#clk',d=>d.open);
await p.goBack();await p.waitForTimeout(300);o.dlgAfter=await p.$eval('#clk',d=>d.open);o.stillToys=await V();
// exercise detail back
await p.click('.tabs [data-view=fit]');await p.waitForTimeout(200);await p.click('[data-fx]');await p.waitForTimeout(200);o.fxDetail=!!await p.$('#fx-list');
await p.goBack();await p.waitForTimeout(300);o.fxHome=!(await p.$('#fx-list'));o.fxv=await V();
await p.goBack();await p.waitForTimeout(300);o.toToday=await V();
await p.goBack();await p.waitForTimeout(300);o.rootToast=await p.evaluate(()=>document.body.innerText.includes('Swipe back again'));o.urlStill=p.url();
console.log(JSON.stringify({o,errs},null,0));await b.close()})();
