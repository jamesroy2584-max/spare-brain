const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,vp,ua] of [['m',{width:375,height:800},'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'],['d',{width:1280,height:850},undefined]]){
const ctx=await b.newContext({viewport:vp,serviceWorkers:'block',userAgent:ua,acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(n+e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(400);await p.click('#t3-demo');await p.waitForTimeout(200);
// briefing via same-as-last needs sitrep: do quick sitrep with a note
await p.click('#sr-new');await p.click('.sr-o >> text=1 hour');await p.waitForTimeout(250);await p.click('#sr-skip');await p.waitForTimeout(60);await p.click('.sr-o >> text=Home');await p.waitForTimeout(250);await p.click('#sr-skip');await p.waitForTimeout(60);await p.fill('#sr-note','Back is sore, take it slow');await p.click('#sr-finish');await p.waitForTimeout(400);
await p.click('.next [data-act="remind"]');await p.waitForTimeout(300);
console.log(n,'task',await p.textContent('#rm-task'),'|',await p.innerText('#rm-when'));
console.log(n,'android btn visible',await p.isVisible('#rm-android'));
await p.click('#rm-day [data-v="tomorrow"]');await p.click('#rm-time [data-v="custom"]');await p.fill('#rm-clock','07:30');await p.waitForTimeout(100);
console.log(n,'when',await p.innerText('#rm-when'));
if(n==='m'){console.log('---DETAILS---\n'+await p.textContent('#rm-prev'));const a=await p.getAttribute('#rm-android','href');console.log('intent',a.slice(0,140),'...',a.length);}
const dl=p.waitForEvent('download');await p.click('#rm-ics');const d=await dl;const path=await d.path();const ics=require('fs').readFileSync(path,'utf8');
console.log(n,'ics file',d.suggestedFilename(),'lines',ics.split('\r\n').length,'alarms',(ics.match(/BEGIN:VALARM/g)||[]).length,'maxbytes',Math.max(...ics.split('\r\n').map(l=>Buffer.byteLength(l))));
if(n==='d')console.log(ics.split('\r\n').slice(0,14).join('\n'));
const g=await p.getAttribute('#rm-google','href');console.log(n,'google',decodeURIComponent(g).slice(0,160));
// editor reminder path
await p.waitForTimeout(500);await p.click('.tabs [data-view="list"]');await p.waitForTimeout(200);
await p.click('[data-act="add"]').catch(()=>{});await p.waitForTimeout(200);
await p.click('#f-remind');await p.waitForTimeout(200);console.log(n,'empty-title toast ok');
await p.fill('#f-title','Test call');await p.click('#f-remind');await p.waitForTimeout(200);console.log(n,'editor remind open',await p.evaluate(()=>document.querySelector('#remind').open),await p.textContent('#rm-task'));
await p.screenshot({path:`/tmp/wq3/rm-${n}.png`});
console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));await ctx.close();}
console.log('ERR',errs);await b.close();})();
