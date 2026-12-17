const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const r={};const errs=[];
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',hasTouch:true,isMobile:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const W=(t=350)=>p.waitForTimeout(t);const S=(n)=>p.screenshot({path:'/tmp/wq3/sf_'+n+'.png'});
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#sick');await W(1200);
r.ver=await p.evaluate(()=>__aid.ver());
r.badG=await p.evaluate(()=>{const q=__sf(),ids=new Set(window.GUIDES.map(g=>g.id)),o=[];for(const [k,K] of Object.entries({...q.KIND,...q.TKIND}))if(K.g&&!ids.has(K.g))o.push(k+':'+K.g);return o;});
r.home=await p.evaluate(()=>window.GUIDES.filter(g=>g.grp==='home').length);
r.plates=await p.evaluate(async()=>{const o=[];for(const g of window.GUIDES.filter(g=>g.grp==='home')){const x=await fetch('img/g-'+g.id+'.webp');if(!x.ok)o.push(g.id);}return o;});
await S('1safe');
await p.click('[data-sf=next]');await W();await S('2what');
await p.click('[data-sfs=nose]');await p.click('[data-sfs=throat]');await p.click('[data-sfs=fever]');await W(100);
await p.click('[data-sf=next]');await W();
await p.click('[data-sfdur]:nth-of-type(1)');await p.click('[data-sffev=f1]');await W(100);await S('3more');
await p.click('[data-sf=next]');await W();await S('4plan');

r.planHas=await p.evaluate(()=>document.body.innerText.match(/(Cold|Flu|Fever|throat)[^\n]{0,40}/i)?.[0]);
const st=await p.$('[data-sfd="0"]');if(st){await st.click();await W(100);}
const tr=await p.$('[data-sftemp]');if(tr){await tr.click();await W(100);}
const gl=await p.$('[data-sfl=gl]');if(gl){await gl.click();await W(100);}
await p.click('[data-sf=save]');await W(500);await S('5saved');
r.saved=await p.evaluate(()=>{const s=__aid.S();return {sf:(s.sf||[]).length,sfd:Object.keys(s.sfd||{}).length};});
// flag path
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#sick');await W(900);
await p.click('[data-sff]');await W(300);await S('6flag');r.flagTxt=await p.evaluate(()=>document.body.innerText.match(/(911|ER now|Call)[^\n]{0,40}/)?.[0]);
// tired
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#tired');await W(900);await S('7tsafe');
await p.click('[data-sf=next]');await W();await p.click('[data-sfe=heavy]');await p.click('[data-sfe=fog]');await p.click('[data-sf=next]');await W();
await p.click('[data-sfc=hot]');await p.click('[data-sfc=pm]');await W(100);await S('8clue');await p.click('[data-sf=next]');await W();
await p.click('[data-sfb="1"]');await W(100);await S('9bat');await p.click('[data-sf=next]');await W();await S('10tplan');
r.tplan=await p.evaluate(()=>document.body.innerText.match(/(MS fatigue|Heat|heat)[^\n]{0,50}/)?.[0]);
await p.click('[data-sf=save]');await W(400);
// Health hub
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#g=homecold');await W(900);await S('11guide');
r.plateShown=await p.evaluate(()=>{const i=document.querySelector('img[src*="g-homecold"]');return !!i&&i.naturalWidth>0;});
await p.click('#g-back');await W(600);await p.click('.g-filt [data-gf=home]');await W(400);r.listHas=await p.evaluate(()=>document.body.innerText.includes('Sick-Day Shelf'));await S('12list');
// pain finder link
await p.goto('about:blank');await p.goto('http://localhost:8777/?qa#hurt');await W(900);const lk=await p.$('[data-pf=sick]');r.pfLink=!!lk;if(lk){await lk.click();await W(500);r.pfToSf=await p.evaluate(()=>!!document.querySelector('[data-sfm=sick],[data-sff]'));await S('13pf2sf');}
// health tab
await p.goto('http://localhost:8777/?qa');await W(900);const ht=await p.$('[data-tab=health]');if(ht){await ht.click();await W(500);}await S('14health');r.hub=await p.evaluate(()=>!!document.querySelector('.sf-hub'));
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
