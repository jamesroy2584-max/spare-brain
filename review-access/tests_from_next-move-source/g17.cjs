const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const ids=['papdeny','pappa','papmeds','papmcare','papssdi','fodstart','fodswap','fodmeals','fodout','fodflare','ndburn','ndshut','ndrecover','ndexplain','ndmask','acccane','accplac','accbath','acchome','accgame','medpreg','medglp','meddry','mednew','wood2','conc1'];
await p.goto('http://localhost:8777/');await p.waitForTimeout(700);await p.click('.tabs [data-view="guides"]');await p.waitForTimeout(700);const r={};
r.n=await p.evaluate(()=>GUIDES.length);r.have=await p.evaluate(ids=>ids.filter(i=>!GUIDES.some(g=>g.id===i)),ids);
r.body=await p.evaluate(()=>['Insurance & benefits','Low-FODMAP kitchen','Autistic & ADHD','Mobility & access','Meds & side effects'].filter(t=>!document.body.innerText.includes(t)));
r.dupIds=await p.evaluate(()=>{const s=new Set(),d=[];for(const g of GUIDES){if(s.has(g.id))d.push(g.id);s.add(g.id)}return d});
await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight));await p.waitForTimeout(1500);
r.broken=await p.evaluate(async ids=>{const bad=[];await Promise.all(ids.map(i=>new Promise(res=>{const im=new Image();im.onload=()=>res();im.onerror=()=>{bad.push(i);res()};im.src='img/g-'+i+'.webp'})));return bad},ids);
const t=await p.evaluate(()=>{const h=[...document.querySelectorAll('h2,h3')].find(x=>x.textContent.includes('Insurance & benefits'));if(h){h.scrollIntoView({block:'start'});return true}return false});r.sec=t;await p.waitForTimeout(500);await p.screenshot({path:'/tmp/wq3/v82_sec.png'});
for(const id of ['papdeny','fodswap','accplac','medpreg','conc1']){await p.goto('http://localhost:8777/#g='+id);await p.waitForTimeout(600);r[id]=(await p.textContent('h1')).slice(0,40);}
await p.goto('http://localhost:8777/#g=papdeny');await p.waitForTimeout(600);await p.screenshot({path:'/tmp/wq3/v82_guide.png'});
r.call911=await p.evaluate(()=>/911/.test(document.querySelector('main')?.innerText||''));
r.ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
console.log(JSON.stringify(r));console.log('errs',errs);await b.close();})();
