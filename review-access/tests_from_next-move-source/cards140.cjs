const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const go=async(h)=>{await p.goto('about:blank');await p.goto('http://localhost:8777/?qa'+h);await p.waitForTimeout(900);};
for(const c of ['sos','home','pet','paper','safe']){await go('#c='+c);const t=await p.evaluate(()=>document.body.innerText);o[c]={poison:t.includes('1-800-222-1222'),texas:/texas/i.test(t),len:t.length};await p.screenshot({path:'/tmp/wq3/c140_'+c+'.png',fullPage:false});}
await go('');o.ver=await p.evaluate(()=>window.__aid.ver());
const G=await p.evaluate(()=>(window.GUIDES||[]).filter(g=>/texas/i.test(JSON.stringify({t:g.title,s:g.short,v:g.voice,st:g.steps,c:g.callouts,sh:g.shortcut,a:g.avoid,k:g.m&&g.m.kw}))).map(g=>g.id));o.texasGuides=G;o.n=await p.evaluate(()=>(window.GUIDES||[]).length);
for(const g of ['trail1','bird4','bird5','stars','fish1','accplac','reslandlord','monhelp','homeallergy']){await go('#g='+g);o['g_'+g]=await p.evaluate(()=>document.querySelector('h1,h2')?.textContent.slice(0,60));}
await go('#g=bird5');await p.screenshot({path:'/tmp/wq3/c140_bird5.png'});
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
