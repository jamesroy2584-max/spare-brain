const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
for(const c of ['sos','pet']){await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#c='+c);await p.waitForTimeout(900);
const t=await p.evaluate(()=>{const e=[...document.querySelectorAll('*')].find(x=>x.children.length<40&&/1-800-222-1222|426-4435/.test(x.textContent)&&x.offsetHeight>100&&x.offsetHeight<1200);if(e){e.scrollIntoView({block:'start'});return e.className}});console.log(c,t);await p.waitForTimeout(300);await p.screenshot({path:'/tmp/wq3/c140b_'+c+'.png'});}
await b.close();})();
