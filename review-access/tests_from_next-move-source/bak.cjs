const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);
const sr=async()=>{if(await p.$('#b-resit'))await p.click('#b-resit');else await p.click('#sr-new');await p.waitForTimeout(100);for(let i=0;i<4;i++){await p.click('#sr-skip');await p.waitForTimeout(60);} await p.click('#sr-finish');await p.waitForTimeout(400);};
// fresh user with tasks: no nudge yet
await sr();
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));s.tasks=[{id:'a1',title:'Pay water bill',cat:'money',mins:15,imp:3,eff:1,notes:'',created:Date.now(),done:null,skips:0,where:'any',log:[]}];localStorage.setItem('nextmove',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(400);await sr();
const n0=await p.locator('.bak-nudge').count();
// age baseline 31 days
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));s.bak.base=Date.now()-31*864e5;localStorage.setItem('nextmove',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(400);await sr();
const n1=await p.locator('.bak-nudge').count();
await p.screenshot({path:'/tmp/wq3/bak-brief.png'});
// later -> hidden
await p.click('[data-bak="later"]');await p.waitForTimeout(300);const n2=await p.locator('.bak-nudge').count();
// clear snooze, back up now -> download + hidden
await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('nextmove'));s.bak.snooze=0;localStorage.setItem('nextmove',JSON.stringify(s));});
await p.reload();await p.waitForTimeout(400);await sr();
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('.bak-nudge [data-bak="now"]')]);
await p.waitForTimeout(300);const n3=await p.locator('.bak-nudge').count();
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));await p.waitForTimeout(400);
const last=await p.textContent('.bak-line');const cal=await p.getAttribute('#m-bak-cal','href');
await p.locator('.bak-line').scrollIntoViewIfNeeded();await p.screenshot({path:'/tmp/wq3/bak-more.png'});
await p.uncheck('#m-bak-on');await p.waitForTimeout(200);const off=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).bak.on);
console.log(JSON.stringify({n0,n1,n2,n3,file:dl.suggestedFilename(),last,cal:cal.slice(0,90),off}));console.log('ERR',errs);await b.close();})();
