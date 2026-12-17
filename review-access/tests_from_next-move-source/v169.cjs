const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:700},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={t:[]};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.clk.rpg=Object.assign(S.clk.rpg||{},{on:true,fl:22,best:22,gold:99999,atk:true,seen:Date.now(),evP:null,pk:{t:"shop"},own:5,eq:5,arm:5,fg:{w:{},a:0},mat:{gl:13,sc:40,em:5,gm:20,tf:5}});S.clk.gob=S.clk.gob||{n:{}};S.clk.gob.intro={"xmas-2026-12-01":1};localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1400);
const pos=(s)=>p.evaluate((s)=>{const b=document.querySelector(s);return b?{top:Math.round(b.getBoundingClientRect().top),ev:document.querySelector('#cr-ev').scrollTop,f:document.activeElement?.dataset?.pk||document.activeElement?.dataset?.pko||document.activeElement?.dataset?.pkv}:null},s);
o.tabs=await p.$$eval('#cr-ev .cr-tabs button',a=>a.map(x=>x.textContent+':'+x.getAttribute('aria-selected')));
await p.screenshot({path:'/tmp/wq3/v169-buy.png'});
// buy glass: forge becomes ready
await p.locator('#cr-ev [data-pko="0"]').scrollIntoViewIfNeeded();await p.click('#cr-ev [data-pko="0"]');await p.waitForTimeout(250);
o.ready=await p.$eval('#cr-ev [data-pkv="forge"]',e=>e.textContent);o.buyPos=await pos('#cr-ev [data-pko="0"]');
await p.click('#cr-ev [data-pkv="forge"]');await p.waitForTimeout(300);o.fTop=await pos('#cr-ev [data-pkv="forge"]');
await p.screenshot({path:'/tmp/wq3/v169-forge.png'});
const q='#cr-ev [data-pk="fgw"]';await p.locator(q).scrollIntoViewIfNeeded();o.start=await pos(q);
for(let i=0;i<3;i++){await p.click(q);await p.waitForTimeout(300);o.t.push(await pos(q));}
o.fgn=await p.$eval('#cr-ev .cr-fgn',e=>e.textContent).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/v169-forged.png'});
await p.click('#cr-ev [data-pkv="shop"]');await p.waitForTimeout(300);o.backBuy=await pos('#cr-ev [data-pko="0"]');
await p.click('#cr-ev [data-pkv="forge"]');await p.waitForTimeout(300);o.backForge=await pos(q);
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
