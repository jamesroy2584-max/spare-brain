const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const go=async(h)=>{await p.goto('about:blank');await p.goto('http://localhost:8777/?qa'+h);await p.waitForTimeout(900);};
await go('');await p.click('nav.tabs [data-view=tools]');await p.click('[data-tool=more]');await p.waitForTimeout(400);
o.meRows=await p.$$eval('[data-me]',e=>e.map(x=>x.dataset.me+':'+x.checked));
await p.$eval('.me-box',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'/tmp/wq3/me_box.png'});
const cnt=async()=>{await go('#g=homecold');await p.click('#g-back');await p.waitForTimeout(500);return p.evaluate(()=>({n:document.querySelector('.list-h p').textContent.match(/\d+/)[0],chips:[...document.querySelectorAll('.g-filt [data-gf]')].map(x=>x.dataset.gf).join(','),bird5:!!document.querySelector('[data-guide=bird5],[data-g=bird5],a[href*=bird5]'),txt:document.body.innerText.includes('Birding 5')}));};
o.before=await cnt();
await go('');await p.click('nav.tabs [data-view=tools]');await p.click('[data-tool=more]');await p.waitForTimeout(400);
for(const k of ['ms','fod','nd'])await p.uncheck(`[data-me=${k}]`);
o.saved=await p.evaluate(()=>JSON.parse(localStorage.nextmove).me);
o.after=await cnt();
await go('#c=paper');await p.waitForTimeout(500);o.paperShip=await p.evaluate(()=>document.body.innerText.includes('SHIP'));
await go('#g=msrelapse');o.direct=await p.evaluate(()=>document.body.innerText.includes('elapse'));
// checkin sym chips
await go('');await p.click('nav.tabs [data-view=brief]');await p.click('#sr-new').catch(()=>{});await p.waitForTimeout(300);
for(const [k,v] of [['time',60],['fuel',2],['loc','home'],['body',2]]){await p.click(`.sr-o[data-k="${k}"][data-o="${v}"]`);await p.waitForTimeout(350);}
o.sym=await p.$$eval('.sr-o[data-k="sym"]',e=>e.map(x=>x.dataset.o));
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
