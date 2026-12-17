const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const out={};const hc=async()=>{if(await p.$('#hc-wrap [data-hc="ok"]'))await p.click('#hc-wrap [data-hc="ok"]');};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await hc();if(await p.$('[data-cr="on"]'))await p.click('[data-cr="on"]');await p.waitForTimeout(300);await hc();
// boss floor so the art hangs well outside the bubble
await p.goto('http://localhost:8777/sw.js');await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));S.clk.rpg.fl=10;S.clk.rpg.wxs=false;localStorage.setItem('nextmove',JSON.stringify(S));});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1500);await hc();
for(let i=0;i<60;i++){if(await p.$('.bw-b.foe'))break;await p.dispatchEvent('#bw-grid .bw-b:not(.pp):not(.foe)','pointerdown');await p.waitForTimeout(25);}
await p.waitForTimeout(700);
const pts=await p.evaluate(()=>{const f=document.querySelector('.bw-b.foe'),fr=f.getBoundingClientRect(),art=f.querySelector('.cr-foe').getBoundingClientRect();const res={boss:f.classList.contains('boss'),bub:[fr.left,fr.top,fr.width],art:[art.left,art.top,art.width,art.height],on:null,empty:null};
const inB=(x,y)=>Math.hypot(x-(fr.left+fr.width/2),y-(fr.top+fr.height/2))<fr.width/2+2;
for(let y=art.top+2;y<art.bottom-2;y+=3)for(let x=art.left+2;x<art.right-2;x+=3){if(inB(x,y))continue;const e=document.elementFromPoint(x,y);const own=e&&e.closest('.bw-b')===f;if(own&&!res.on)res.on=[x,y,e.tagName];if(!own&&e&&e.closest('.bw-b')&&e.closest('.bw-b')!==f&&!res.empty)res.empty=[x,y];}
return res;});
out.pts=pts;
const hp=()=>p.evaluate(()=>document.querySelector('.bw-b.foe')?.getAttribute('aria-label'));
out.before=await hp();
if(pts.on){await p.mouse.click(pts.on[0],pts.on[1]);await p.waitForTimeout(400);}
out.afterBody=await hp();
await p.screenshot({path:'/tmp/wq3/v177-boss.png'});
// swipe across the art: should count once, not once per shape
const lab0=await hp();const n0=+((lab0||'').match(/([\d,]+) of/)||[0,'0'])[1].replace(/,/g,'');
const f=pts.art;await p.evaluate(()=>window.__h=0);
await p.evaluate(({f})=>{const g=document.getElementById('bw-grid');let prev=null;let n=0;for(let x=f[0]+f[2]*0.25;x<f[0]+f[2]*0.75;x+=2){const t=document.elementFromPoint(x,f[1]+f[3]*0.5);if(t&&t!==prev){t.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,buttons:1,pointerType:'touch',relatedTarget:prev}));n++;}prev=t;}window.__ov=n;},{f});
await p.waitForTimeout(400);const lab1=await hp();const n1=+((lab1||'').match(/([\d,]+) of/)||[0,'0'])[1].replace(/,/g,'');
out.swipe={overEvents:await p.evaluate(()=>window.__ov),hpDrop:n0-n1,lab1};
console.log(JSON.stringify(out));console.log('ERRS',JSON.stringify(errs.filter(e=>!/404/.test(e))));await b.close();})();
