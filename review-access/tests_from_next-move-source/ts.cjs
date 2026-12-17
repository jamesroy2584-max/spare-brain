const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
for (const [w,h] of [[412,917],[360,740]]) {
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,serviceWorkers:'block',isMobile:true,hasTouch:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/#click');await p.waitForTimeout(900);
for (const m of ['click','spin','game','breathe','focus']) { const k=w+m;
 if (m!=='click') { await p.click('#ts-menu'); await p.click(`#ts-toys [data-bwg-toy=${m}]`); await p.waitForTimeout(400); }
 r[k]=await p.evaluate(()=>{const d=document.querySelector('#clk');const vis=s=>{const e=document.querySelector(s);return e&&e.offsetParent!==null};return {cls:d.className,scroll:[d.scrollHeight,d.clientHeight],ttl:document.querySelector('#ts-ttl').textContent,bar:[...document.querySelectorAll('#ts-bar button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()),stageOver:(()=>{const s=[...document.querySelectorAll('#clk > :is(#clk-stage,#tg-stage,.t2-stage)')].find(e=>!e.hidden);return s?[s.id,s.scrollHeight,s.clientHeight]:null})()}});
 await p.screenshot({path:`/tmp/wq3/ts_${k}.png`});
 await p.click('#ts-menu');await p.waitForTimeout(200);await p.screenshot({path:`/tmp/wq3/ts_${k}_menu.png`});
 r[k+'tiles']=await p.$$eval('#ts-tiles button, #ts-tiles input',x=>x.filter(b=>b.offsetParent).map(b=>(b.textContent||b.id).trim()).join('|'));
 const px=await p.$$('#ts-x [data-tsp]'); if(px[0]){await px[0].click();await p.waitForTimeout(250);await p.screenshot({path:`/tmp/wq3/ts_${k}_panel.png`});r[k+'panel']=await p.$eval('#ts-sh-t',e=>e.textContent);await p.click('#ts-up');}
 await p.click('#ts-back');await p.waitForTimeout(150);
 const go=await p.$('#ts-bar .ts-go:visible'); if(go){await go.click();await p.waitForTimeout(1200);r[k+'go']=await go.textContent();await p.screenshot({path:`/tmp/wq3/ts_${k}_run.png`});await go.click();}
}
await p.click('#ts-help');await p.waitForTimeout(150);r[w+'help']=await p.$eval('#ts-how',e=>!e.hidden&&e.textContent.slice(0,40));await p.click('#ts-back');
await p.click('#ts-menu');await p.click('#ts-toys [data-bwg-toy=wrap]');await p.waitForTimeout(300);r[w+'wrap']=await p.$eval('#clk',d=>d.className);
await p.click('#bwg-menu');await p.click('#bwg-toys [data-bwg-toy=click]');await p.waitForTimeout(300);r[w+'back']=await p.$eval('#clk',d=>d.className);
await p.click('#ts-top [data-go-toys]');await p.waitForTimeout(300);r[w+'toys']=await p.$eval('#clk',d=>d.open);
await ctx.close();}
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
