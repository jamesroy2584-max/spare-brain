const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);const r={};
r.snd=await p.evaluate(async()=>{const G=NMGob(),o={};for(const [k] of G.TYPES){const sr=22050,oac=new OfflineAudioContext(1,sr*2,sr);G.scream(oac,k,0.8);const bf=await oac.startRendering(),d=bf.getChannelData(0);let pk=0,last=0,nan=0;for(let i=0;i<d.length;i++){if(isNaN(d[i]))nan++;const v=Math.abs(d[i]);if(v>pk)pk=v;if(v>0.002)last=i;}o[k]=[+pk.toFixed(2),+(last/sr).toFixed(2),nan];}return o;});
r.bad=Object.entries(r.snd).filter(([k,[pk,len,n]])=>pk<0.05||pk>1||len>1.6||n).map(x=>x.join(':'));
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);await p.click('[data-cr="off"]');await p.waitForTimeout(200);
await p.click('#bw-gob');await p.waitForTimeout(200);r.logOpen=!(await p.$eval('#bw-log',e=>e.hidden));
await p.click('[data-godds="lots"]');await p.waitForTimeout(200);
await p.click('#bw-gob');await p.waitForTimeout(100);
let shot=false;let found=0;
for(let i=0;i<48;i++){await p.dispatchEvent(`[data-bw="${i}"]`,'pointerdown');await p.waitForTimeout(30);const g=await p.$(`[data-bw="${i}"].gob`);if(g){found++;if(!shot){await p.waitForTimeout(320);await p.$eval('#bw-grid',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/v81_pop.png'});shot=true;}}}
r.found=found;r.say=await p.$eval('#bw-say',e=>e.textContent);r.btn=await p.$eval('#bw-gob',e=>e.textContent);
r.saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).clk.gob);
await p.waitForTimeout(1700);r.facesGone=await p.$$eval('.gb-face',x=>x.length);
await p.click('#bw-gob');await p.waitForTimeout(200);await p.$eval('#bw-log',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'/tmp/wq3/v81_log.png'});
r.logItems=await p.$$eval('.gob-log li:not(.gob-un)',x=>x.length);
await p.click('[data-godds="off"]');await p.waitForTimeout(200);let f2=0;for(let i=0;i<48;i++){await p.dispatchEvent(`[data-bw="${i}"]`,'pointerdown');if(await p.$(`[data-bw="${i}"].gob`))f2++;}r.offFound=f2;
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
