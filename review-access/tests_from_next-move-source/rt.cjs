const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ok=(c,m)=>console.log(c?'PASS':'FAIL',m);
const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Mobile Safari/537.36'});
await ctx.addInitScript(()=>{const D=Date;const fake=new D(2026,10,29,10,0,0).getTime();const off=fake-D.now();class FD extends D{constructor(...a){if(a.length)super(...a);else super(D.now()+off)}static now(){return D.now()+off}}window.Date=FD;});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#routines');await p.waitForTimeout(900);
ok(await p.$('.rt-pack'),'routines screen with packs');
await p.screenshot({path:'/tmp/wq3/rt-empty.png',fullPage:false});
await p.click('[data-rt-pack=floor]');await p.waitForTimeout(300);
let n=await p.evaluate(()=>JSON.parse(localStorage.nextmove).tasks.filter(t=>t.rt).length);ok(n===6,'floor pack 6 tasks: '+n);
const S=()=>p.evaluate(()=>JSON.parse(localStorage.nextmove));
let s=await S();const tam=s.tasks.find(t=>t.rt==='teetham');ok(tam.due==='2026-11-30','teeth am (7:30, now 10:00) due tomorrow: '+tam.due);
const tpm=s.tasks.find(t=>t.rt==='teethpm');ok(tpm.due==='2026-11-29'&&tpm.trk==='trk:teeth'&&tpm.guide==='careteeth','teeth pm today with trk+guide');
await p.screenshot({path:'/tmp/wq3/rt-on.png',fullPage:true});
// done teeth pm from Today list -> tracker log
await p.click(`[data-rt-done="${tpm.id}"]`);await p.waitForTimeout(300);
s=await S();ok((s.trk?.log||[]).some(e=>e.k==='teeth'),'teeth tracker logged');ok(s.tasks.find(t=>t.rt==='teethpm').due==='2026-11-30','teethpm next due tomorrow');
// undo
await p.click('[data-rt-undo]');await p.waitForTimeout(300);s=await S();ok(!(s.trk.log||[]).some(e=>e.k==='teeth')&&s.tasks.find(t=>t.rt==='teethpm').due==='2026-11-29','undo removes log and resets due');
// tracker -> task: log meds via NMTrack? turn on medsmid & medspm; tap tracker meds by calling the tracker button requires trackers on. Use toggle.
await p.check('[data-rt-on=medsmid]');await p.waitForTimeout(200);await p.check('[data-rt-on=medspm]');await p.waitForTimeout(200);
// edit: days for laundry, Saturday default; turn on dishes and change time
await p.click('[data-rt-ed=laundry]');await p.waitForTimeout(200);
await p.click('#rte-d [data-d="2"]');await p.fill('#rte-at','11:30');await p.click('#rte-f button[type=submit]');await p.waitForTimeout(300);
s=await S();let L=s.tasks.find(t=>t.rt==='laundry');ok(L&&String(L.dow)==='2,6'&&L.at==='11:30'&&L.due==='2026-12-01','laundry Tue+Sat 11:30, due Tue Dec 1: '+(L&&L.due+' '+L.dow));
// pets
await p.click('#rt-petadd');await p.fill('#rt-pn','Biscuit');await p.click('[data-pk=dog]');await p.click('#rt-petf button[type=submit]');await p.waitForTimeout(300);
await p.click('#rt-petadd');await p.click('[data-pk=other]');await p.fill('#rt-po','goat');await p.click('#rt-petf button[type=submit]');await p.waitForTimeout(300);
s=await S();const pt=s.tasks.filter(t=>(t.rt||'').startsWith('p:')).map(t=>t.title);console.log(pt);ok(pt.includes('Feed Biscuit: breakfast')&&pt.includes('Let Biscuit out, or walk')&&pt.some(x=>/the goat/.test(x))&&pt.includes("Clean the goat's cage or habitat"),'pet routines');
await p.screenshot({path:'/tmp/wq3/rt-pets.png',fullPage:true});
// complete a dow task via list; nextDue respects dow
await p.evaluate(()=>{});
// calendar ics
const ics=await p.evaluate(()=>{const a=document.querySelector('#rt-ics');return !!a});ok(ics,'ics button');
await p.click('#rt-calgo');await p.waitForTimeout(200);const href=await p.getAttribute('#rtc-go','href');ok(href.startsWith('intent:')&&/rrule/.test(href),'android intent w/ rrule');
await p.screenshot({path:'/tmp/wq3/rt-cal.png'});
await p.evaluate(()=>{document.querySelector('#rtc-go').removeAttribute('href')});await p.click('#rtc-go');await p.waitForTimeout(900);
s=await S();ok(s.tasks.filter(t=>t.rem).length===1,'one marked on calendar');
await p.click('#rtc-skip');await p.waitForTimeout(100);await p.keyboard.press('Escape');await p.waitForTimeout(200);
// laundry wk rrule
await p.evaluate(()=>{});
// Today card
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);
ok(await p.$('.rt-card'),'today routine card on home');await p.screenshot({path:'/tmp/wq3/rt-home.png',fullPage:true});
// list view meta
await p.click('.tabs [data-view=list]');await p.waitForTimeout(300);const lt=await p.innerText('#main');ok(/Tue, Sat/.test(lt),'list shows days');ok(/On your calendar/.test(lt),'list shows calendar tag');
await p.screenshot({path:'/tmp/wq3/rt-list.png',fullPage:false});
// Dates
await p.click('.tabs [data-view=tools]');await p.click('[data-tool=dates]');await p.waitForTimeout(400);ok(await p.$('.dt-today'),'dates today agenda');
const dics=await p.evaluate(()=>new Promise(r=>{const a=document.querySelector('#dt-ics');a.click();setTimeout(async()=>{r(await (await fetch(a.href)).text())},200)}));
ok(/UID:rt-laundry@mynextmove/.test(dics)&&/BYDAY=TU,SA/.test(dics)&&/FREQ=DAILY/.test(dics),'dates ics has routines');
await p.screenshot({path:'/tmp/wq3/rt-dates.png',fullPage:false});
// Guide page button
await p.goto('http://localhost:8777/#g=carekitchen');await p.waitForTimeout(700);ok(await p.$('[data-rt-g=carekitchen]'),'guide box turn on');await p.click('[data-rt-g=carekitchen]');await p.waitForTimeout(200);s=await S();ok(s.tasks.some(t=>t.rt==='dishes'),'dishes on via guide');
await p.screenshot({path:'/tmp/wq3/rt-guide.png',fullPage:false});
// rollover: set teethpm due 2 days ago
await p.evaluate(()=>{const s=JSON.parse(localStorage.nextmove);s.tasks.find(t=>t.rt==='teethpm').due='2026-11-27';localStorage.nextmove=JSON.stringify(s)});await p.reload();await p.waitForTimeout(600);
s=await S();const tp=s.tasks.find(t=>t.rt==='teethpm');ok(tp.due==='2026-11-29'&&tp.log.some(a=>a.a==='miss'),'rollover with miss log');
// doctor summary lines
const hl=await p.evaluate(()=>1);
console.log('errs',errs);await b.close();})();
