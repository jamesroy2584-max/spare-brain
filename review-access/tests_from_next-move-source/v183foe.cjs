const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:3,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>localStorage.nextmove&&JSON.parse(localStorage.nextmove).clk?.rpg);
await set({fl:6,best:6,hp:99,atk:false,seen:Date.now(),pk:null});await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
if(await p.$('#hc-wrap'))await p.click('#hc-wrap [data-hc="ok"]');await p.waitForTimeout(300);let n=0;for(let i=0;i<60&&n<1;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp):not(.foe)','pointerdown');await p.waitForTimeout(40);n=(await p.$$('#bw-grid .bw-b.foe')).length;}
await p.waitForTimeout(900);const f=await p.$('#bw-grid .bw-b.foe');if(f){const r=await f.boundingBox();await p.screenshot({path:process.argv[2]||'/tmp/wq3/foe.png',clip:{x:r.x-70,y:r.y-60,width:r.width+140,height:r.height+110}});}
console.log(JSON.stringify({foe:!!f,errs}));await b.close();})();
