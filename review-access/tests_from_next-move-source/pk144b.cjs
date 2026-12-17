const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,fl:5,best:12,gold:100,atk:true,seen:Date.now(),evP:{k:'kid',ri:0,ord:[0,1,2]}});S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1000);
o.storyImg=await p.$eval('#cr-ev img.cr-ev-art',e=>e.complete&&e.naturalWidth).catch(()=>null);await p.screenshot({path:'/tmp/wq3/pk-story.png'});
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.evP=null;r.pic=false;window.__bwm.CR.st().evP={k:'kid',ri:0,ord:[0,1,2]};window.__bwm.CR.show();});await p.waitForTimeout(300);
o.noPic=await p.$$eval('#cr-ev img.cr-ev-art',e=>e.length);
await p.evaluate(()=>{const r=window.__bwm.CR.st();r.evP=null;r.pic=true;window.__bwm.CR.show();});
// all images load
o.bad=await p.evaluate(async()=>{const n=[...'sc-beast-awake sc-bounty sc-camp sc-chest sc-doors sc-elite sc-forge sc-hole sc-ladder sc-mb2 sc-mb3 sc-merchant sc-mimic sc-miniboss sc-mystery sc-portal sc-shrine sc-treasure st-kid st-wolf2 ic-gl ic-gab'.split(' ')];const bad=[];for(const k of n){const r=await fetch('img/'+k+'.webp');if(!r.ok)bad.push(k)}return bad;});
console.log(JSON.stringify({o,errs}));await b.close();})();
