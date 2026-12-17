const { chromium } = require('/home/user/node_modules/playwright');
const fs=require('fs');const AXE=fs.readFileSync('/home/user/node_modules/axe-core/axe.min.js','utf8');
(async()=>{const b=await chromium.launch();const errs=[];const out={};
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:1,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));
const run=async(name)=>{await p.waitForTimeout(500);await p.addScriptTag({content:AXE});const r=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:['wcag2a','wcag2aa','best-practice'],rules:{region:{enabled:false}}});return r.violations.map(v=>({id:v.id,imp:v.impact,n:v.nodes.length,ex:v.nodes.slice(0,3).map(n=>n.target.join(' ')+' :: '+(n.html||'').slice(0,80)+' :: '+(n.failureSummary||'').split('\n').slice(1,2).join('').slice(0,140))}));});out[name]=r;};
const go=async(h)=>{await p.goto('about:blank');await p.goto('http://localhost:8777/?qa'+h);await p.waitForTimeout(900);};
await go('');await p.click('nav.tabs [data-view=tools]');await p.click('[data-look=light]');await go('');await run('today');
for(const v of ['list','toys','fit','health','tools']){await p.click(`nav.tabs [data-view=${v}]`);await run(v);}
await p.click('nav.tabs [data-view=brief]');await p.waitForTimeout(300);await p.click('#sr-new');await run('ci1');
for(let i=0;i<3;i++){await p.click('.sr-o >> nth=0');await p.waitForTimeout(300);}await p.click('.sr-o >> nth=1');await p.waitForTimeout(400);await run('ci_last');
await p.click('#sr-finish');await run('plan');
await go('#g=homecold');await run('guide');
await go('#sick');await run('sick');await go('#hurt');await run('pain');
await go('#hx');await run('hx');await go('#routines');await run('rt');await go('#dates');await run('dates');
await go('#g=homecold');await p.click('#g-back');await run('glist');
for(const t of ['click','spin','focus','breathe','bubbles']){await go('#'+t);await run('toy_'+t);}
await go('#level');await run('kit_level');await go('#nightlight');await run('kit_night');
await go('#sick');await p.click('[data-sf=next]');await p.click('[data-sfs=cough]');await p.click('[data-sf=next]');await p.click('[data-sf=next]');await run('sick_plan');
await go('#tired');await run('tired');
await go('#garden');await run('garden');await go('#wrap');await run('wrap');
for(const [k,v] of Object.entries(out)){console.log('== '+k);v.forEach(x=>console.log(` ${x.imp} ${x.id} x${x.n} | ${x.ex.join(' || ')}`));}
console.log('errs',errs);await b.close();})();
