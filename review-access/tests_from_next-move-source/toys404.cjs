const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'});await ctx.grantPermissions(['clipboard-read','clipboard-write'],{origin:'http://localhost:8777'});const p=await ctx.newPage();p.on('response',r=>{if(r.status()==404)console.log('404',r.url())});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const r={};let n=0;const U='http://localhost:8777/';
const st=()=>p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));return JSON.parse(localStorage[k]);});
const mode=()=>p.evaluate(()=>({open:document.getElementById('clk').open,click:!document.getElementById('clk-stage').hidden,wrap:!document.getElementById('bw-stage').hidden,game:!document.getElementById('tg-stage').hidden}));
const sit=async(sr)=>{await p.evaluate((sr)=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.sitrep={time:30,fuel:2,loc:'home',body:1,head:[],fire:'none',at:Date.now(),...sr};localStorage[k]=JSON.stringify(S);},sr);await p.goto(U+'?r='+(n++));await p.waitForTimeout(500);};
await p.goto(U);await p.waitForTimeout(600);
r.intro=await p.$$eval('.toy-row .toy-chip',a=>a.map(x=>x.getAttribute('href')));
await p.click('.tabs [data-view=toys]');r.firstClk=await p.$eval('[data-clk]',e=>e.dataset.clk);
await p.screenshot({path:'/tmp/wq3/toys_intro.png'});
// hash routes
for(const [h,m] of [['wrap','wrap'],['bubble','wrap'],['tap','game'],['game','game'],['click','click'],['clicker','click']]){await p.goto(U+'?h='+(n++)+'#'+h);await p.waitForTimeout(500);const mm=await mode();r['h_'+h]=mm.open&&mm[m];r['h_'+h+'_clean']=!(await p.evaluate(()=>location.hash));}
await p.goto(U+'?h='+(n++)+'#toys');await p.waitForTimeout(500);r.toysView=await p.evaluate(()=>document.body.dataset.view);
r.tiles=await p.$$eval('.toy-tile',a=>a.length);
await p.screenshot({path:'/tmp/wq3/toys_page.png',fullPage:true});
await p.click('[data-toy-link="wrap"]');await p.waitForTimeout(200);r.copied=await p.evaluate(()=>navigator.clipboard.readText());
// in-page hashchange
await p.evaluate(()=>location.hash='#tap');await p.waitForTimeout(400);r.hashchange=(await mode()).game;
await p.click('#ts-menu');await p.click('#ts-x [data-ts-link]');await p.waitForTimeout(200);r.dlgCopy=await p.evaluate(()=>navigator.clipboard.readText());
await p.click('#ts-toys [data-go-toys]');await p.waitForTimeout(300);r.allFromDlg=(await p.evaluate(()=>document.body.dataset.view))+'/'+(await mode()).open;
// add fidget break and complete via Start
await p.click('#toy-add');await p.waitForTimeout(200);let S=await st();const t=S.tasks.find(x=>x.toy);r.task=t&&t.title+'|'+t.mins;
r.addDis=await p.$eval('#toy-add',e=>e.disabled);
await p.evaluate(()=>{const k=Object.keys(localStorage).find(k=>localStorage[k].includes('"tasks"'));const S=JSON.parse(localStorage[k]);S.tasks.forEach(t=>{if(!t.toy)t.done=Date.now()});localStorage[k]=JSON.stringify(S);});
await sit({});const sb=await p.$('.next [data-act="start"]');r.startLbl=sb&&await sb.innerText();
if(sb){await sb.click();await p.waitForTimeout(400);r.startOpen=(await mode()).open;
 await p.click('[data-cm="wrap"]');await p.waitForTimeout(200);for(let i=0;i<12;i++)await p.tap(`.bw-b[data-bw="${i}"]`);await p.click('#bw-stage .bwg-top [data-go-toys]');await p.waitForTimeout(400);
 S=await st();r.autoDone=!!S.tasks.find(x=>x.toy).done;}
// brief toy row for scattered
await sit({head:['scattered']});r.loopRow=await p.$('.soc-loop .toy-row')!==null;await sit({head:['bored']});r.briefRow=await p.$('.toy-also .toy-row')!==null;
await p.screenshot({path:'/tmp/wq3/toys_brief.png',fullPage:false});
await sit({head:['fine']});r.briefNone=await p.$('.toy-also')===null;
// guide search
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.fill('#g-q','fidget');await p.waitForTimeout(300);r.gcard=await p.$('.toy-gcard')!==null;
// guide page stim
await p.goto(U+'?g='+(n++)+'#g=stim');await p.waitForTimeout(500);r.stimRow=await p.$('.toy-row')!==null;
await p.goto(U+'?g='+(n++)+'#g=caresense');await p.waitForTimeout(500);r.senseRow=await p.$('.toy-row')!==null;
// more box
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));await p.waitForTimeout(300);await p.click('.tabs [data-view=toys]');await p.waitForTimeout(300);r.moreToys=await p.evaluate(()=>document.body.dataset.view);
await p.click('#b-back');await p.waitForTimeout(300);r.back=await p.evaluate(()=>document.body.dataset.view);
const man=await (await p.request.get(U+'manifest.webmanifest')).json();r.short=man.shortcuts.map(s=>s.url);
console.log(JSON.stringify(r,null,0));console.log('errs',errs);await b.close();})();
