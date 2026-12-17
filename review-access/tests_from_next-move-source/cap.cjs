const {chromium}=require('/home/user/node_modules/playwright');
const iso=(n)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-CA')};
(async()=>{const b=await chromium.launch();const out={};const errs=[];
const p=await b.newPage({viewport:{width:390,height:844}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.evaluate(()=>{localStorage.clear();navigator.serviceWorker?.getRegistrations().then(r=>r.forEach(x=>x.unregister()))});await p.reload();await p.waitForTimeout(800);
await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);await p.click('[data-bd-new="acct"]');await p.fill('#bd-b [data-bk="bal"]','5');await p.click('#bd-form button[type=submit]');await p.waitForTimeout(300);
const setB=async(bud)=>{await p.evaluate((bud)=>{const s=JSON.parse(localStorage.nextmove);s.bud=bud;localStorage.nextmove=JSON.stringify(s)},bud);await p.reload();await p.waitForTimeout(600);await p.click('.tabs [data-view="money"]');await p.waitForTimeout(300);};
const txt=(s)=>p.evaluate(s=>[...document.querySelectorAll(s)].map(e=>e.textContent.replace(/\s+/g,' ').trim()),s);
const mk=(bal)=>({acct:[{id:'a',name:'Checking',bal,at:Date.now()}],inc:[{id:'i',name:'Pay',amt:1500,freq:'2wk',next:iso(10)}],bills:[{id:'r',name:'Rent',amt:1000,freq:'month',next:iso(3),cat:'home'}],pots:[],goals:[],log:[]});
for(const bal of [3000,1100,1010]){await setB(mk(bal));out['safe'+bal]=(await txt('.bd-big'))[0];out['sug'+bal]=(await txt('.bd-sug'))[0];}
await setB(mk(1100));await p.click('[data-bd-act="treat"]');await p.waitForTimeout(200);out.pre=await p.evaluate(()=>document.querySelector('#bd-b [data-bk="amt"]').value);
await p.click('#bd-form button[type=submit]');await p.waitForTimeout(300);out.safeAfter=(await txt('.bd-big'))[0];out.sugAfter=(await txt('.bd-sug'))[0];
await p.screenshot({path:'/tmp/wq3/cap.png'});
await setB({...mk(1100),pots:[{id:'p',name:'Treat',amt:20,per:'day'}]});out.d0=(await txt('.bd-big'))[0];await p.click('[data-bd-act="treat"]');await p.waitForTimeout(200);out.dpre=await p.evaluate(()=>document.querySelector('#bd-b [data-bk="amt"]').value);await p.click('#bd-form button[type=submit]');await p.waitForTimeout(300);out.dAfter=(await txt('.bd-big'))[0];
await setB({...mk(1100),pots:[{id:'p',name:'Fun',amt:100,per:'month'}]});out.m0=(await txt('.bd-big'))[0];await p.click('[data-bd-act="treat"]');await p.waitForTimeout(200);out.mpre=await p.evaluate(()=>document.querySelector('#bd-b [data-bk="amt"]').value);await p.click('#bd-form button[type=submit]');await p.waitForTimeout(300);out.mAfter=(await txt('.bd-big'))[0];
console.log(JSON.stringify({out,errs},null,1));await b.close()})();
