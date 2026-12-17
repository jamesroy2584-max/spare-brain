const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}T12:00:00').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const o={};
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.addInitScript(fake('2026-10-25'));const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
const st=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.rpg);
const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
const load=async()=>{await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);};
await load();for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>JSON.parse(localStorage.nextmove||'{}').clk?.rpg);
for(const k of ['hw1','hw2','hw3']){await set({fl:5,best:25,gold:500,evP:{k,ri:0,ord:[0,1,2]}});await load();o[k]=await p.$eval('#cr-ev',e=>e.innerText.replace(/\s+/g,' '));if(k==='hw1')await p.screenshot({path:'/tmp/wq3/hw1.png'});if(k==='hw3')await p.screenshot({path:'/tmp/wq3/hw3.png'});await p.click('#cr-ev [data-ev="0"]');o[k+'_r']=await p.$eval('.cr-ev-res',e=>e.textContent);await p.click('[data-ev=go]');}
o.hw2needs=await p.evaluate(()=>1);
for(const fl of [10,20,30,40]){await set({fl,evP:null,atk:false});await load();for(let i=0;i<48;i++){if(await p.$('.bw-b.boss'))break;await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(10);}await p.waitForTimeout(400);o['boss'+fl]=await p.$eval('.bw-b.boss',e=>e.getAttribute('aria-label')).catch(()=>null);if(fl===20){await p.$eval('#bw-grid',e=>e.scrollIntoView({block:'center'}));await p.screenshot({path:'/tmp/wq3/murk.png'});}}
await p.click('#cr-hud [data-cr=bag]');o.bag=await p.$eval('#cr-bag',e=>{const t=e.innerText;const i=t.indexOf('Holiday trophies');return t.slice(i,i+260).replace(/\s+/g,' ');});
o.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
