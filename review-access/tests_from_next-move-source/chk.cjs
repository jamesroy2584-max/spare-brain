const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};const st=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));return JSON.parse(localStorage[k]);});
await p.goto('http://localhost:8777/#move');await p.waitForTimeout(500);
r.card=!!await p.$('.fx-chkc [data-fxcheck]');await p.click('.fx-chkc [data-fxcheck]');await p.waitForTimeout(200);
r.intro=await p.innerText('h1');await p.screenshot({path:'/tmp/wq3/chk_intro.png'});
await p.click('#fc-go');await p.click('#fc-start');for(let i=0;i<9;i++)await p.click('#fc-tap');await p.waitForTimeout(1100);r.clock=await p.innerText('#fc-clock');
await p.screenshot({path:'/tmp/wq3/chk_legs.png'});
await p.click('#fc-stop');await p.click('[data-fcn="1"]');r.legsN=await p.innerText('.fx-big b');await p.click('#fc-next');
await p.click('#fc-start');await p.waitForTimeout(1100);await p.click('[data-fcopt="3"]');
await p.click('[data-fcopt="2"]');
await p.click('#fc-start');await p.waitForTimeout(2200);await p.click('#fc-stop');await p.click('#fc-next');
await p.click('[data-fcopt="3"]');await p.waitForTimeout(200);
r.res=await p.innerText('.fc-res');r.rec=await p.innerText('.fx-chkv .fx-plan h2');await p.screenshot({path:'/tmp/wq3/chk_res.png',fullPage:true});
await p.click('#fc-use');await p.waitForTimeout(200);r.toast=await p.innerText('#toast');
let S=await st();r.prog=S.fit.prog.track+S.fit.prog.n;r.tasks=S.tasks.filter(t=>t.fit).map(t=>t.fit+'|'+t.rep+'|'+t.due);r.checks=S.fit.checks.length;
r.line=await p.innerText('.fx-chkl');
// finish a session -> ask feel
const fin=async()=>{const ids=await p.$$eval('[data-pchk]',a=>a.map(x=>x.dataset.pchk));for(const id of ids)await p.click(`[data-pchk="${id}"]`);await p.click('#fx-pfin');await p.waitForTimeout(150);};
await fin();r.ask=!!await p.$('[data-pfeel]');await p.screenshot({path:'/tmp/wq3/chk_feel.png'});
await p.click('[data-pfeel="easy"]');S=await st();r.n1=S.fit.prog.n;
await fin();await p.click('[data-pfeel="easy"]');S=await st();r.n2=S.fit.prog.n;r.t2=await p.innerText('#toast');
await fin();await p.click('[data-pfeel="hard"]');S=await st();r.n3=S.fit.prog.n;
// recheck via list Start
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);const t=S.tasks.find(t=>t.fit==='check');t.due=new Date().toLocaleDateString('en-CA');t.imp=3;S.tasks.filter(t=>t.fit==='plan').forEach(t=>t.done=Date.now());localStorage[k]=JSON.stringify(S);});
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.sitrep={time:30,fuel:2,loc:'home',body:1,head:[],fire:'none',at:Date.now()};localStorage[k]=JSON.stringify(S);});await p.goto('http://localhost:8777/?q=1');await p.waitForTimeout(500);
const tid=(await st()).tasks.find(t=>t.fit==='check').id;
const sb=await p.$(`.next [data-act="start"][data-id="${tid}"]`);r.sb=!!sb;if(sb){await sb.click();}else{await p.evaluate(()=>{});}
await p.waitForTimeout(300);r.recheck=await p.$('#fc-go')!==null;
if(r.recheck){await p.click('#fc-go');await p.click('#fc-cant');await p.click('[data-fcopt="1"]');await p.click('#fc-skip');await p.click('#fc-skip');await p.click('[data-fcopt="1"]');r.res2=await p.innerText('.fc-res');r.rec2=await p.innerText('.fx-chkv .fx-plan h2');await p.screenshot({path:'/tmp/wq3/chk_res2.png',fullPage:true});await p.click('#fc-keep').catch(()=>{});S=await st();r.checkDone=!!S.tasks.find(t=>t.fit==='check').done;}
r.prompt=await p.evaluate(()=>1);
console.log(JSON.stringify(r,null,1),errs);
const ok=r.card&&r.intro==='Fitness check'&&r.legsN==='10'&&/Standing strength/.test(r.rec)&&r.prog==='stand0'&&r.tasks.length===2&&r.checks===1&&r.ask&&r.n1===1&&r.n2===3&&r.n3===3&&r.recheck&&/was/.test(r.res2)&&/Seated gentle/.test(r.rec2)&&r.checkDone&&!errs.length;
console.log(ok?'PASS':'FAIL');await b.close();process.exit(ok?0:1);})();
