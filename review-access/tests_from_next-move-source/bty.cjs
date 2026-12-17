const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/status of 404/.test(m.text())&&errs.push(m.text()));const o={};
const R=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);};
await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(1500);
o.def=await R().then(r=>[r.abuy,r.asn]);o.stripDefault=!!(await p.$('#cr-autos'));
await seed({abuy:true,asn:30,atk:true,sto:false,seen:Date.now(),kb:{grum:9,squib:60,bog:300},bt:{L:[{t:'pop',n:3,c:0},{t:'any',n:2,c:0},{t:'floor',n:2,c:0}],n:4}});
o.strip=await p.$eval('#cr-autos',e=>e.innerText.replace(/\s+/g,' ')).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/v139_strip.png'});
await p.click('#cr-autos [data-cr="autooff"]');await p.waitForTimeout(200);o.afterOff=await R().then(r=>[r.abuy,r.asn]);o.stripGone=!(await p.$('#cr-autos'));o.say=await p.$eval('#bw-say',e=>e.textContent);
// bag top section
await p.click('[data-cr="bag"]');await p.waitForTimeout(300);o.bagFirst=await p.$eval('#cr-bag h3',e=>e.innerText);o.asnChips=await p.$$eval('[data-cr^="asn"]',e=>e.map(x=>x.textContent));
await p.click('[data-cr="asn50"]');await p.waitForTimeout(150);o.asn=(await R()).asn;await p.screenshot({path:'/tmp/wq3/v139_bag.png'});
await p.click('#cr-bag [data-cr="autooff"]');await p.waitForTimeout(150);o.asn2=(await R()).asn;
await p.click('#cr-back');await p.waitForTimeout(200);
// bounties via menu
await p.click('#bwg-menu');await p.waitForTimeout(200);o.tile=!!(await p.$('#bwg-crawl [data-cr="bty"]'));await p.click('#bwg-crawl [data-cr="bty"]');await p.waitForTimeout(300);
o.btyTxt=await p.$eval('#cr-bty',e=>e.innerText.replace(/\s+/g,' ').slice(0,700));o.title=await p.$eval('#bwg-sh-t',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/v139_bty.png'});
const before=JSON.stringify((await R()).bt.L[2]);await p.click('[data-bsw="2"]');await p.waitForTimeout(150);o.swapped=before!==JSON.stringify((await R()).bt.L[2]);
await p.$eval('#cr-bty',e=>e.querySelector('h3').scrollIntoView());await p.screenshot({path:'/tmp/wq3/v139_mst.png'});
await p.click('#cr-back');await p.waitForTimeout(200);
// progress: self pops + kills
for(let i=0;i<40;i++){const f=await p.$('#bw-grid .bw-b.foe');await p.dispatchEvent(f?'#bw-grid .bw-b.foe':'#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(25);const r=await R();if(r.bt.n>=6)break;}
await p.waitForTimeout(300);const r=await R();o.btN=r.bt.n;o.L=r.bt.L.map(x=>x.t+':'+x.c+'/'+x.n);o.kb=r.kb;o.tr=Object.keys(r.tr).length;o.say2=await p.$eval('#bw-say',e=>e.textContent);
o.ach=Object.keys(r.ach).filter(k=>/^bt|^m[13]$/.test(k));
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(o,null,1));console.log('errs',errs);await b.close()})();
