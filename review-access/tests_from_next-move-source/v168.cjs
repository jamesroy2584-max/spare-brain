const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:700},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={tops:[]};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.clk.rpg=Object.assign(S.clk.rpg||{},{on:true,fl:22,best:22,gold:99999,atk:true,seen:Date.now(),evP:null,pk:{t:"shop"},own:5,eq:5,arm:5,mat:{gl:0,sc:0,em:0,gm:0,tf:0}});S.clk.gob=S.clk.gob||{n:{}};S.clk.gob.intro={"xmas-2026-12-01":1};S.clk.mode='wrap';localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1400);
const pos=()=>p.evaluate(()=>{const b=document.querySelector('#cr-ev [data-pko="1"]');const sc=[];for(let e=b;e;e=e.parentElement)if(e.scrollTop)sc.push((e.id||e.className).slice(0,20)+':'+e.scrollTop);return {top:Math.round(b.getBoundingClientRect().top),sc:sc.join(','),focus:document.activeElement?.dataset?.pko,msg:document.querySelector('#cr-ev .cr-ev-res')?.textContent}});
await p.locator('#cr-ev [data-pko="1"]').scrollIntoViewIfNeeded();
o.start=await pos();
for(let i=0;i<4;i++){await p.click('#cr-ev [data-pko="1"]');await p.waitForTimeout(250);o.tops.push(await pos());}
await p.click('#cr-ev [data-pko="0"]');await p.waitForTimeout(250);o.gl=await pos();
await p.screenshot({path:'/tmp/wq3/v168.png'});
o.mats=await p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg.mat);
// use forge view: should go to top of forge
const n=await p.$$eval('#cr-ev [data-pko]',a=>a.length);await p.click(`#cr-ev [data-pko="${n-1}"]`);await p.waitForTimeout(300);o.forge=await p.$eval('#cr-ev h3',e=>e.textContent);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
