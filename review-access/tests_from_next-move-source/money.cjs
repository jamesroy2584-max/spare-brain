const {chromium}=require('/home/user/node_modules/playwright');
const iso=(n)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
(async()=>{const b=await chromium.launch();const out={};const errs=[];
for(const [w,h,tag] of [[390,844,'m'],[1280,900,'d']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.evaluate(()=>{localStorage.clear();navigator.serviceWorker?.getRegistrations().then(r=>r.forEach(x=>x.unregister()))});await p.reload();await p.waitForTimeout(800);
await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);
if(tag==='m')await p.screenshot({path:'/tmp/wq3/money-empty.png'});
const add=async(k,vals,chips={},ck)=>{await p.click(`[data-bd-new="${k}"] >> nth=0`);await p.waitForTimeout(150);for(const [f,v] of Object.entries(vals))await p.fill(`#bd-b [data-bk="${f}"]`,String(v));for(const [f,v] of Object.entries(chips))await p.click(`#bd-b [data-bk="${f}"] [data-v="${v}"]`);if(ck)await p.check(`#bd-b [data-bk="${ck}"]`);if(tag==='m'&&k==='bill'&&!out.shot){out.shot=1;await p.screenshot({path:'/tmp/wq3/money-editor.png'});}await p.click('#bd-form button[type=submit]');await p.waitForTimeout(200);};
await add('acct',{name:'Checking',bal:2000});
await add('inc',{name:'Paycheck',amt:1500,next:iso(5)},{freq:'2wk'});
await add('bill',{name:'Rent',amt:900,next:iso(2)},{freq:'month',cat:'home'});
await add('bill',{name:'Electric',amt:150,next:iso(-1)},{freq:'month',cat:'util'});
await add('bill',{name:'Phone',amt:80,next:iso(20)},{freq:'month'},'auto');
await add('pot',{name:'Daily treat',amt:5},{per:'day'});
await add('goal',{name:'New mower',target:600,saved:0,by:iso(120)});
out[tag+'safe0']=await p.textContent('.bd-big');
// Electric paid
await p.click('[data-bd-paid] >> nth=0');await p.waitForTimeout(200);
out[tag+'afterPaid']=await p.evaluate(()=>({bal:JSON.parse(localStorage.nextmove).bud.acct[0].bal,next:JSON.parse(localStorage.nextmove).bud.bills.find(x=>x.name==='Electric').next,safe:document.querySelector('.bd-big').textContent}));
// treat spend
await p.click('.bd-pot [data-bd-spend]');await p.waitForTimeout(150);await p.fill('#bds-amt','3.5');await p.click('#bds-form button[type=submit]');await p.waitForTimeout(200);
out[tag+'treat']=await p.evaluate(()=>[document.querySelector('.bd-pot-v').textContent,JSON.parse(localStorage.nextmove).bud.acct[0].bal,document.querySelector('.bd-big').textContent]);
// what-if
await p.click('#bd-what');await p.waitForTimeout(200);await p.fill('#bd-wv','5000');await p.press('#bd-wv','Enter');await p.waitForTimeout(200);out[tag+'what']=await p.textContent('.bd-wr');
await p.click('#bd-wx');await p.waitForTimeout(100);
// update balance
await p.click('#bd-bal');await p.waitForTimeout(150);await p.fill('#bdb-b input','1800');await p.click('#bdb-form button[type=submit]');await p.waitForTimeout(200);
out[tag+'bal']=await p.textContent('.bd-big');
out[tag+'ovf']=await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className).slice(0,5));
out[tag+'tabs']=await p.evaluate(()=>[...document.querySelectorAll('.tabs button')].map(b=>Math.round(b.getBoundingClientRect().width)));
await p.screenshot({path:`/tmp/wq3/money-${tag}.png`,fullPage:true});
await p.click('.tabs [data-view="brief"]');await p.waitForTimeout(300);out[tag+'card']=await p.evaluate(()=>document.querySelector('.bd-card')?.textContent.slice(0,140));
await p.close();}
console.log(JSON.stringify({out,errs},null,1));await b.close()})();
