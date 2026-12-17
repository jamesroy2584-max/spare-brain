const {chromium}=require('/home/user/node_modules/playwright');
const iso=(n)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
(async()=>{const b=await chromium.launch();const out={};const errs=[];
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.evaluate(()=>{localStorage.clear();navigator.serviceWorker?.getRegistrations().then(r=>r.forEach(x=>x.unregister()))});await p.reload();await p.waitForTimeout(800);
const setB=async(bud)=>{await p.evaluate((bud)=>{const s=JSON.parse(localStorage.nextmove||'{}');s.bud=bud;localStorage.nextmove=JSON.stringify(s)},bud);await p.reload();await p.waitForTimeout(600);await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);};
const txt=(s)=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.textContent.replace(/\s+/g,' ').trim()),s);
const ov=()=>p.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);await p.click('[data-bd-new="acct"]');await p.fill('#bd-b [data-bk="bal"]','5');await p.click('#bd-form button[type=submit]');await p.waitForTimeout(300);
const base={acct:[{id:'a',name:'Checking',bal:2500,at:Date.now()}],inc:[{id:'i',name:'Pay',amt:1500,freq:'2wk',next:iso(5),dom:1}],bills:[{id:'r',name:'Rent',amt:1000,freq:'month',next:iso(10),cat:'home'},{id:'c',name:'Card',amt:80,freq:'month',next:iso(12),cat:'debt'},{id:'y',name:'Car registration',amt:120,freq:'year',next:iso(60),cat:'car'}],pots:[],goals:[],log:[]};
await setB(base);
out.step1=await txt('.bd-step h2');out.sug=await txt('.bd-sug');out.pct=await txt('.bd-pct');out.ov1=await ov();
await p.screenshot({path:'/tmp/wq3/mrec-1.png',fullPage:true});
console.log(JSON.stringify(out),errs);
// use treat
await p.click('[data-bd-act="treat"]');await p.waitForTimeout(200);
out.potPre=await p.evaluate(()=>({n:document.querySelector('#bd-b [data-bk="name"]').value,a:document.querySelector('#bd-b [data-bk="amt"]').value,per:document.querySelector('#bd-b [data-bk="per"] [aria-checked="true"]')?.dataset.v,del:document.querySelector('#bd-del').hidden}));
await p.click('#bd-form button[type=submit]');await p.waitForTimeout(200);
out.pots=await p.evaluate(()=>JSON.parse(localStorage.nextmove).bud.pots);
// cushion
await p.click('.bd-step [data-bd-act="cushion"]');await p.waitForTimeout(200);
out.cushPre=await p.evaluate(()=>['name','target','by'].map(k=>document.querySelector(`#bd-b [data-bk="${k}"]`).value));
await p.click('#bd-form button[type=submit]');await p.waitForTimeout(200);
out.goals=await p.evaluate(()=>JSON.parse(localStorage.nextmove).bud.goals);
// move now
const mv=p.locator('[data-bd-act="now"]');out.nowBtn=await mv.count();if(out.nowBtn){out.nowTxt=await mv.textContent();await mv.click();await p.waitForTimeout(200);out.nowToast=await p.textContent('#toast');}
out.step2=await txt('.bd-step h2');
// complete starter -> debt step
await p.evaluate(()=>{const s=JSON.parse(localStorage.nextmove);s.bud.goals[0].saved=1000;localStorage.nextmove=JSON.stringify(s)});await p.reload();await p.waitForTimeout(500);await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);
out.step3=await txt('.bd-step h2');out.step3p=await txt('.bd-step p');
await p.click('[data-bd-act="lowdebt"]');await p.waitForTimeout(200);out.step4=await txt('.bd-step h2');
await p.screenshot({path:'/tmp/wq3/mrec-2.png',fullPage:true});
// lumpy
const lb=p.locator('[data-bd-act="lumpy"]');out.lumpBtn=await lb.count();if(out.lumpBtn){await lb.click();await p.waitForTimeout(200);out.lumpPre=await p.evaluate(()=>['name','target','by'].map(k=>document.querySelector(`#bd-b [data-bk="${k}"]`).value));await p.keyboard.press('Escape');}
// guide link from money
await p.click('.bd-step [data-bd-guide]');await p.waitForTimeout(300);out.guideH=await txt('.guide h1');out.back=await txt('#g-back');
// guide bud button
out.gbud=await txt('[data-gbud]');await p.screenshot({path:'/tmp/wq3/mrec-guide.png'});
await p.click('[data-gbud]');await p.waitForTimeout(300);out.afterGbud=await p.evaluate(()=>({open:document.querySelector('#bd-ed').open,h:document.querySelector('#bd-h').textContent}));
await p.keyboard.press('Escape');
// gap case
await setB({...base,inc:[{id:'i',name:'Pay',amt:400,freq:'2wk',next:iso(5)}]});out.gap=await txt('.bd-step h2');out.gapSug=await txt('.bd-sug');
// guides list money section
await p.click('.tabs [data-view="guides"]');await p.waitForTimeout(300);out.moneySec=await p.evaluate(()=>[...document.querySelectorAll('.g-sec.money .gt-t')].map(e=>e.textContent));out.ov2=await ov();
// empty income
await setB({acct:[{id:'a',name:'Checking',bal:100}],inc:[],bills:[{id:'r',name:'Rent',amt:500,freq:'month',next:iso(3)}],pots:[],goals:[],log:[]});out.noinc=await txt('.bd-step h2');
console.log(JSON.stringify({out,errs},null,1));await b.close()})();
