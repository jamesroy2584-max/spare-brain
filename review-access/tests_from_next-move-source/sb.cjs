const { chromium } = require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);const r={};
// render every sound offline: check non-silent, no clipping, duration
r.snd=await p.evaluate(async()=>{const X=NMSfx(),o={};for(const k of X.keys){const sr=22050,oac=new OfflineAudioContext(1,sr*1.6,sr);X.play(oac,k,0.8);const bf=await oac.startRendering(),d=bf.getChannelData(0);let pk=0,last=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;if(v>0.002)last=i;}o[k]=[+pk.toFixed(2),+(last/sr).toFixed(2)];}return o;});
r.bad=Object.entries(r.snd).filter(([k,[pk,len]])=>pk<0.03||pk>1||len>1.3).map(x=>x.join(':'));
await p.goto('http://localhost:8777/#click');await p.waitForTimeout(700);
r.sbBtn=await p.$eval('#clk-sb',e=>e.textContent);
await p.click('#clk-sb');await p.waitForTimeout(300);r.boardOpen=!(await p.$eval('#clk-board',e=>e.hidden));r.chips=await p.$$eval('#clk-board [data-sb]',x=>x.length);
await p.screenshot({path:'/tmp/wq3/v80_board.png'});
await p.click('[data-sb="game.coin"]');await p.waitForTimeout(200);r.sel=await p.$eval('#clk-sb',e=>e.textContent);r.saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).clk.snd);
await p.click('[data-sb="mix.vapor"]');await p.waitForTimeout(200);
await p.$eval('#clk-btn',e=>e.scrollIntoView({block:'center'}));
const names=new Set();for(let i=0;i<8;i++){await p.dispatchEvent('#clk-btn','pointerdown');await p.dispatchEvent('#clk-btn','pointerup');await p.waitForTimeout(80);names.add(await p.$eval('#clk-now',e=>e.textContent));}
r.shuffleNames=[...names];
await p.click('#clk-look');await p.waitForTimeout(200);r.lookClosesBoard=await p.$eval('#clk-board',e=>e.hidden);
await p.click('#clk-sb');await p.click('[data-sb="mix.all"]');await p.waitForTimeout(150);
const all=new Set();for(let i=0;i<10;i++){await p.dispatchEvent('#clk-btn','pointerdown');await p.dispatchEvent('#clk-btn','pointerup');await p.waitForTimeout(60);all.add(await p.$eval('#clk-now',e=>e.textContent));}r.allNames=all.size;
await p.click('[data-sb="thock"]');await p.waitForTimeout(150);r.back=await p.$eval('#clk-sb',e=>e.textContent);
await p.evaluate(()=>{location.hash='#tap'});await p.waitForTimeout(500);r.boardHiddenTap=await p.$eval('#clk-board',e=>e.hidden);
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r,null,0).slice(0,3000));console.log('errs',errs);await b.close();})();
