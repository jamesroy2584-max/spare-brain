const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
for (const [w,h] of [[390,844],[360,740]]) {
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);
const k=w+'';
// turn crawl on if off
if(await p.$('#cr-hud [data-cr=on]')) { await p.click('#cr-hud [data-cr=on]'); await p.waitForTimeout(400);} 
r[k+'scroll']=await p.$eval('#clk',d=>[d.scrollHeight,d.clientHeight]);
r[k+'grid']=await p.$eval('#bw-grid',g=>{const a=g.getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),Math.round(a.width),innerHeight]});
r[k+'bar']=await p.$eval('#bwg-bar',g=>{const a=g.getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom)]});
r[k+'barBtns']=await p.$$eval('#bwg-bar button',x=>x.map(b=>b.textContent.trim()));
await p.dispatchEvent('#bw-grid .bw-b','pointerdown');await p.waitForTimeout(100);
r[k+'popped']=await p.$$eval('#bw-grid .bw-b.pp',x=>x.length);
await p.screenshot({path:`/tmp/wq3/bwg_${k}_play.png`});
await p.click('#bwg-menu');await p.waitForTimeout(200);
r[k+'menu']=await p.$eval('#bwg-sheet',e=>!e.hidden);
r[k+'tiles']=await p.$$eval('#bwg-tiles button',x=>x.map(b=>b.textContent.trim().replace(/\s+/g,' ')));
await p.screenshot({path:`/tmp/wq3/bwg_${k}_menu.png`});
await p.click('#bwg-crawl [data-cr=ach]');await p.waitForTimeout(200);
r[k+'ach']=await p.$eval('#cr-ach',e=>!e.hidden); r[k+'achT']=await p.$eval('#bwg-sh-t',e=>e.textContent);
await p.screenshot({path:`/tmp/wq3/bwg_${k}_ach.png`});
await p.click('#bwg-up');await p.waitForTimeout(150);r[k+'upTiles']=await p.$eval('#bwg-tiles',e=>!e.hidden);
await p.click('#bwg-help2');await p.waitForTimeout(150);await p.screenshot({path:`/tmp/wq3/bwg_${k}_how.png`});
await p.click('#cr-back');await p.waitForTimeout(150);r[k+'closed']=await p.$eval('#bwg-sheet',e=>e.hidden);
await p.click('#bwg-slot [data-cr=bag]');await p.waitForTimeout(200);r[k+'bag']=await p.$eval('#cr-bag',e=>!e.hidden)&&await p.$eval('#bwg-sheet',e=>!e.hidden);
await p.screenshot({path:`/tmp/wq3/bwg_${k}_bag.png`});
await p.click('#cr-back');await p.waitForTimeout(150);
r[k+'scroll2']=await p.$eval('#clk',d=>[d.scrollHeight,d.clientHeight,d.scrollTop]);
await p.click('#bw-stage .bwg-top [data-go-toys]');await p.waitForTimeout(300);
r[k+'toys']=[await p.$eval('#clk',d=>d.open),await p.evaluate(()=>location.hash)];
await ctx.close();}
// night light: home and brief have no data-night, toolbox has
const ctx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});const p=await ctx.newPage();
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);r.homeNight=await p.$$eval('[data-night]',x=>x.filter(e=>e.offsetParent).length);
console.log(JSON.stringify(r,null,0));console.log('errs',errs);await b.close();})();
