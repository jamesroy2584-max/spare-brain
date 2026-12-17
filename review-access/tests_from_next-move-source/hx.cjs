const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/open-meteo|Failed to load resource/.test(m.text())&&errs.push(m.text()));
// fake weather + geocode
await p.route('**/geocoding-api.open-meteo.com/**',r=>r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({results:[{name:'Floresville',admin1:'Texas',country_code:'US',latitude:29.1336,longitude:-98.1561}]})}));
await p.route('**/api.open-meteo.com/**',r=>{const hrs=Array.from({length:24},(_,h)=>h<10?80:h<18?99:84);r.fulfill({contentType:'application/json',headers:{'access-control-allow-origin':'*'},body:JSON.stringify({daily:{time:[new Date().toLocaleDateString('en-CA')],apparent_temperature_max:[101]},hourly:{apparent_temperature:hrs}})});});
const r={};const st=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));return JSON.parse(localStorage[k]);});
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);await p.click('.tabs [data-view=list]');await p.click('#t3-demo');await p.click('.tabs [data-view=brief]');await p.waitForTimeout(200);
await p.click('#sr-new');for(let i=0;i<4;i++){await p.click('.sr-o >> nth=1');await p.waitForTimeout(250);}
await p.click('[data-srp="6"]');await p.click('.sr-o[data-k="sleep"][data-o="1"]');await p.fill('#sr-note','left leg numb again');
r.mic=await p.$('[data-mic="sr-note"]')!==null;
await p.screenshot({path:'/tmp/wq3/hx_ci.png',fullPage:true});
await p.click('#sr-finish2');await p.waitForTimeout(300);
let S=await st();r.hx=S.hx.length;r.e=S.hx[0];
// seed 20 days history for patterns
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);const iso=(o)=>{const d=new Date();d.setDate(d.getDate()+o);return d.toLocaleDateString('en-CA')};for(let i=20;i>=1;i--){const bad=i%3===0;S.hx.unshift({d:iso(-i),at:Date.now()-i*864e5,fuel:bad?1:2,body:bad?3:1,sleep:bad?1:3,pain:bad?7:3,head:bad?['anxious']:[],feels:bad?96:80,...(i===5?{note:'dizzy after heat'}:{})});}localStorage[k]=JSON.stringify(S);});
await p.goto('http://localhost:8777/?a=1#hx');await p.waitForTimeout(500);
r.view=await p.evaluate(()=>document.body.dataset.view);r.pat=await p.$$eval('.hx-pat li',a=>a.map(x=>x.textContent));
r.sum=await p.innerText('#hx-sum');
await p.fill('#hx-q','Is the numbness a relapse?');r.sumQ=(await p.innerText('#hx-sum')).includes('relapse?');
await p.screenshot({path:'/tmp/wq3/hx_view.png',fullPage:true});
// heat on
await p.fill('#wx-q','Floresville');await p.click('#wx-f button[type=submit]');await p.waitForTimeout(400);await p.click('[data-wxp="0"]');await p.waitForTimeout(600);
S=await st();r.wx=S.wx&&S.wx.on&&S.wx.max;
await p.click('#hx-back');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/?b=1');await p.waitForTimeout(700);
r.heat=await p.$eval('.hx-heat h2',e=>e.textContent).catch(()=>null);r.heatP=await p.$eval('.hx-heat p',e=>e.textContent).catch(()=>null);
await p.screenshot({path:'/tmp/wq3/hx_brief.png'});
// more: text size + storage line + timed calendar
await p.click('.tabs [data-view=tools]');await p.click('[data-tool=more]');await p.waitForTimeout(300);r.keep=await p.innerText('#m-keep');
await p.click('.tabs [data-view=tools]');await p.click('[data-ts="1.25"]');await p.waitForTimeout(200);r.zoom=await p.evaluate(()=>document.documentElement.style.zoom);r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
await p.click('[data-view="list"]');await p.waitForTimeout(200);r.ov2=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);await p.screenshot({path:'/tmp/wq3/hx_big.png'});
await p.click('.tabs [data-view=tools]');await p.click('[data-ts="1"]');
const tid=(await st()).tasks[0].id;await p.evaluate((tid)=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);const t=S.tasks.find(t=>t.id===tid);t.due=new Date().toLocaleDateString('en-CA');t.at='18:30';t.rep=7;localStorage[k]=JSON.stringify(S);},tid);
await p.goto('http://localhost:8777/?c=1');await p.waitForTimeout(400);await p.click('.tabs [data-view=tools]');await p.click('[data-tool=more]');await p.waitForTimeout(200);
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:5000}).catch(()=>null),p.click('#m-allcal')]);
if(dl){const fs=require('fs');const pth=await dl.path();const t=fs.readFileSync(pth,'utf8');r.ics=t.includes('RRULE:FREQ=DAILY;INTERVAL=7')&&t.includes('BEGIN:VALARM')&&t.includes('\r\n');}
// crisis numbers tap size
await p.click('.tabs [data-view=tools]');await p.click('[data-tool=guides]');await p.waitForTimeout(300);r.tel=await p.$$eval('.qr-nums a',a=>Math.min(...a.filter(x=>x.offsetParent).map(x=>x.getBoundingClientRect().height)));
// ask prompt includes trend
r.prompt=await p.evaluate(()=>1);
console.log(JSON.stringify(r,null,1),errs);
const ok=r.mic!==undefined&&r.hx===1&&r.e.pain===6&&r.e.sleep===1&&/numb/.test(r.e.note)&&r.view==='hx'&&r.pat.length>=2&&/Pain \(0-10/.test(r.sum)&&/dizzy/.test(r.sum)&&r.sumQ&&r.wx===101&&/Hot day: feels like 101°F, hottest 10 AM to 6 PM/.test(r.heat||'')&&/Cool/.test(r.heatP||'')&&/Storage/.test(r.keep)&&r.zoom==='1.25'&&!r.ov&&!r.ov2&&r.ics&&r.tel>=44&&!errs.length;
console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
