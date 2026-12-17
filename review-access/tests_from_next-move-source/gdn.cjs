const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
for (const [w,h] of [[390,844],[360,740]]) {
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/#garden');await p.waitForTimeout(1200);
const k=w+'';
r[k+'open']=await p.$eval('#clk',d=>[d.open,d.className]);
r[k+'scroll']=await p.$eval('#clk',d=>[d.scrollHeight,d.clientHeight]);
r[k+'cv']=await p.$eval('#g-cv',g=>{const a=g.getBoundingClientRect();return [Math.round(a.top),Math.round(a.bottom),Math.round(a.width),innerHeight]});
r[k+'bar']=await p.$$eval('.gdn-bar button',x=>x.map(b=>{const a=b.getBoundingClientRect();return b.textContent.trim()+':'+Math.round(a.bottom)}));
r[k+'hud']=await p.$eval('#g-hud',e=>e.textContent.trim());
const box=await p.$eval('#g-cv',g=>{const a=g.getBoundingClientRect();return {x:a.left,y:a.top,w:a.width,h:a.height}});
// rake drag
await p.mouse.move(box.x+20,box.y+box.h*0.8);await p.mouse.down();for(let i=0;i<20;i++){await p.mouse.move(box.x+20+i*12,box.y+box.h*0.8+Math.sin(i/3)*10);await p.waitForTimeout(16);}await p.mouse.up();
await p.waitForTimeout(300);r[k+'hud2']=await p.$eval('#g-hud',e=>e.textContent.trim());
await p.click('[data-gtool=ripple]');await p.mouse.click(box.x+box.w*0.2,box.y+box.h*0.25);await p.waitForTimeout(600);
r[k+'tool']=await p.$eval('[data-gtool=ripple]',e=>e.getAttribute('aria-pressed'));
await p.screenshot({path:`/tmp/wq3/gdn_${k}_play.png`});
await p.click('#g-auto');await p.waitForTimeout(2500);r[k+'auto']=await p.$eval('#g-auto',e=>e.getAttribute('aria-pressed'));
await p.screenshot({path:`/tmp/wq3/gdn_${k}_auto.png`});await p.click('#g-auto');
await p.click('#g-menu');await p.waitForTimeout(200);r[k+'menu']=await p.$eval('#g-sheet',e=>!e.hidden);
r[k+'tiles']=await p.$$eval('#g-tiles button',x=>x.map(b=>b.textContent.trim().replace(/\s+/g,' ')));
await p.screenshot({path:`/tmp/wq3/gdn_${k}_menu.png`});
await p.$eval('#g-body',e=>e.scrollTop=9999);await p.screenshot({path:`/tmp/wq3/gdn_${k}_menu2.png`});
await p.click('#g-tl-int');await p.waitForTimeout(200);r[k+'int']=await p.$eval('#g-p-int',e=>!e.hidden&&e.textContent.slice(0,120));
await p.screenshot({path:`/tmp/wq3/gdn_${k}_int.png`});
await p.click('#g-up');await p.click('#g-tl-shed');await p.waitForTimeout(200);
await p.screenshot({path:`/tmp/wq3/gdn_${k}_shed.png`});
r[k+'shed']=await p.$$eval('#g-p-shed .g-sb',x=>x.map(b=>b.textContent.trim()+(b.disabled?'(x)':'')));
await p.click('#g-up');await p.click('#g-tl-jr');await p.waitForTimeout(200);
await p.screenshot({path:`/tmp/wq3/gdn_${k}_jr.png`});
await p.click('#g-up');
for (const th of ['dusk','night','snow','day']) { const c=await p.$(`#g-th [data-gth=${th}]`); if(c){await c.click();await p.waitForTimeout(400);await p.click('#g-back');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/wq3/gdn_${k}_${th}.png`});await p.click('#g-menu');await p.waitForTimeout(150);} else r[k+'noth_'+th]=1; }
r[k+'skyChips']=await p.$$eval('#g-sky button',x=>x.map(b=>b.textContent.trim()));
const sk=await p.$$('#g-sky button'); if(sk[1]){await sk[1].click();await p.waitForTimeout(300);}
await p.click('#g-br');await p.waitForTimeout(200);
await p.click('#g-back');await p.waitForTimeout(2500);r[k+'brl']=await p.$eval('#g-stage',e=>(e.querySelector('#g-brl')||{}).textContent);
await p.screenshot({path:`/tmp/wq3/gdn_${k}_br.png`});
r[k+'scroll2']=await p.$eval('#clk',d=>[d.scrollHeight,d.clientHeight,d.scrollTop]);
await p.click('#g-menu');await p.click('#g-tiles [data-bwg-toy=wrap]');await p.waitForTimeout(400);
r[k+'toWrap']=await p.$eval('#clk',d=>d.className);
await p.click('#bwg-menu');await p.waitForTimeout(150);r[k+'size']=await p.$eval('#bwg-size',e=>e.textContent);
await p.click('#bwg-size');await p.waitForTimeout(300);r[k+'big']=[await p.$$eval('#bw-grid .bw-b',x=>x.length),await p.$eval('#bwg-size',e=>e.textContent)];
await p.click('#cr-back');await p.waitForTimeout(300);await p.screenshot({path:`/tmp/wq3/gdn_${k}_bigbw.png`});
r[k+'bwScroll']=await p.$eval('#clk',d=>[d.scrollHeight,d.clientHeight]);
await p.goto('http://localhost:8777/#garden');await p.waitForTimeout(900);
await p.click('#g-stage .bwg-top [data-go-toys]');await p.waitForTimeout(300);r[k+'toys']=[await p.$eval('#clk',d=>d.open),await p.evaluate(()=>location.hash)];
await ctx.close();}
console.log(JSON.stringify(r,null,0));console.log('errs',errs);await b.close();})();
