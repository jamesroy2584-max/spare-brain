const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};await p.goto('http://localhost:8777/#spin');await p.waitForTimeout(900);
r.btn=await p.$eval('#sp-skin-b',e=>e.textContent);
await p.click('#sp-skin-b');await p.waitForTimeout(200);r.chips=await p.$$eval('[data-spk]',x=>x.map(e=>e.dataset.spk));
await p.$eval('#sp-skins',e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:'/tmp/wq3/v84_spk.png'});
const shots=[];
for(const k of r.chips){await p.click(`[data-spk="${k}"]`);await p.waitForTimeout(120);
 // flick via pointer drag
 const f=await p.$('#sp-field');const bb=await f.boundingBox();const cx=bb.x+bb.width/2,cy=bb.y+bb.height/2;
 await p.$eval('#sp-field',e=>e.scrollIntoView({block:'center'}));const bb2=await f.boundingBox();const X=bb2.x+bb2.width/2,Y=bb2.y+bb2.height/2;
 await p.mouse.move(X+100,Y);await p.mouse.down();for(let i=1;i<=6;i++){const a=i*0.35;await p.mouse.move(X+100*Math.cos(a),Y+100*Math.sin(a));await p.waitForTimeout(8);}await p.mouse.up();await p.waitForTimeout(500);
 shots.push(k);await f.screenshot({path:`/tmp/g18/spk-${k}.png`});}
r.saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).t2.sp.skin);
await p.goto('about:blank');await p.goto('http://localhost:8777/#spin');await p.waitForTimeout(700);r.after=await p.$eval('#sp-skin-b',e=>e.textContent);
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
