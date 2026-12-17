const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&errs.push(m.text()));
const U='http://localhost:8777/';const r={};
await p.goto(U);await p.waitForTimeout(600);
r.n=await p.evaluate(()=>GUIDES.filter(g=>g.grp==='isit').length);
r.dupIds=await p.evaluate(()=>{const c={};GUIDES.forEach(g=>c[g.id]=(c[g.id]||0)+1);return Object.keys(c).filter(k=>c[k]>1)});
r.srcs=await p.evaluate(()=>GUIDES.filter(g=>g.grp==='isit').every(g=>g.sources.length>=2||g.id==='x'));
await p.click('.tabs [data-view=list]').then(()=>p.click('#t3-demo')).then(()=>p.click('.tabs [data-view=brief]'));
const top=async(note,head='fine')=>{ if(await p.$('#b-resit'))await p.click('#b-resit');else await p.click('#sr-new');await p.waitForTimeout(100);
 await p.click('.sr-o >> text=1 hour');await p.waitForTimeout(200);await p.click('.sr-o >> text=Some >> nth=0');await p.waitForTimeout(200);await p.click('.sr-o >> text=Home');await p.waitForTimeout(200);await p.click('.sr-o >> text=Feeling OK');await p.waitForTimeout(250);
 await p.click(`.sr-o[data-o="${head}"]`);await p.fill('#sr-note',note);await p.click('#sr-finish');await p.waitForTimeout(350);
 return await p.evaluate(()=>({gc:document.querySelector('.gcard .gc-t')?.textContent,call:(document.querySelector('.read-call')?.textContent||'').slice(0,90),tiles:[...document.querySelectorAll('main [data-guide]')].slice(0,6).map(e=>e.dataset.guide)}));};
r.anxious=await top('','anxious');r.anxiousIsit=r.anxious.tiles.some(x=>x.startsWith('isit'));
r.chest=await top('chest pain and my left arm hurts');
r.mole=await top('does this mole look bad');
r.memory=await top('keep forgetting things, is it dementia');
r.ibs=await top('ibs flare stomach pain');
r.head=await top('fell and hit my head');
r.numbArm=await top('my arm went numb all of a sudden');
r.tingle=await top('hands tingling on a hot day');
r.fallSeason=await top('fall cleaning and leaf pile');
r.screen=await top('what screenings am i due for');
await p.goto(U+'?y=1');await p.waitForTimeout(500);
// guides view section
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.waitForTimeout(300);
await p.click('[data-gf="isit"]');await p.waitForTimeout(300);
r.tiles=await p.$$eval('.g-sec.isit .g-grid > *',x=>x.length);r.card=await p.$('.sec-card.isit')!==null;
await p.screenshot({path:'/tmp/wq3/isit_sec.png'});
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
// open each
r.open={};for(const id of await p.evaluate(()=>GUIDES.filter(g=>g.grp==='isit').map(g=>g.id))){await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.waitForTimeout(150);await p.click('[data-gf="isit"]');await p.waitForTimeout(150);await p.click(`.g-sec.isit [data-guide="${id}"]`);await p.waitForTimeout(200);r.open[id]=[await p.$eval('h1',e=>e.textContent).catch(()=>null),await p.$$eval('a[href^="http"]',x=>x.length)];
 if(id==='isitheart'||id==='isitmole'||id==='isitstart'){await p.screenshot({path:`/tmp/wq3/${id}.png`});}}
// SOS triage
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.waitForTimeout(200);await p.click('#b-sos');await p.waitForTimeout(200);
r.triBtn=await p.$('[data-guide="isitheart"]')!==null;await p.click('[data-guide="isitheart"]');await p.waitForTimeout(300);r.triH1=await p.$eval('h1',e=>e.textContent).catch(()=>null);
// search
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.waitForTimeout(200);await p.fill('#g-q','mole');await p.waitForTimeout(300);r.search=await p.$$eval('.g-grid [data-guide]',x=>x.slice(0,3).map(e=>e.dataset.guide));
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
