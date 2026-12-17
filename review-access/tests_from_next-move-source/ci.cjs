const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const out={};const errs=[];
for(const [w,h,tag] of [[390,844,'m'],[1280,900,'d']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto('http://localhost:8777/');await p.evaluate(()=>{localStorage.clear();navigator.serviceWorker?.getRegistrations().then(r=>r.forEach(x=>x.unregister()))});await p.reload();await p.waitForTimeout(800);
await p.click('#t3-demo');await p.waitForTimeout(300);
await p.screenshot({path:`/tmp/wq3/ci-start-${tag}.png`,fullPage:true});
out[tag+'tab']=await p.textContent('.tabs [data-view="brief"]');
out[tag+'sosline']=!!await p.$('.sos-line');out[tag+'grid']=!!await p.$('.tri-grid');
await p.click('#sr-new');await p.waitForTimeout(200);
const steps=[];for(let i=0;i<4;i++){steps.push(await p.textContent('.sr-h'));await p.click('.sr-o >> nth=1');await p.waitForTimeout(400);}
out[tag+'steps']=steps;out[tag+'last']=await p.textContent('.sr-h');
await p.click('.sr-o[data-k="head"][data-o="anxious"]');await p.click('.sr-t >> nth=0');
await p.screenshot({path:`/tmp/wq3/ci-last-${tag}.png`,fullPage:true});
await p.click('#sr-finish2');await p.waitForTimeout(400);
out[tag+'plan']=await p.evaluate(()=>[document.querySelector('.read .eyebrow')?.textContent,document.querySelector('.read-t')?.textContent,document.querySelector('.read-call')?.textContent,document.querySelector('#b-resit')?.textContent]);
await p.screenshot({path:`/tmp/wq3/ci-plan-${tag}.png`});
await p.click('.tabs [data-view="list"]');await p.waitForTimeout(200);await p.click('.tabs [data-view="brief"]');await p.waitForTimeout(300);
out[tag+'keep']=!!await p.$('.read');
await p.reload();await p.waitForTimeout(800);out[tag+'reload']=!!await p.$('.read');
await p.click('#b-sos');await p.waitForTimeout(300);out[tag+'sos']=await p.evaluate(()=>[!!document.querySelector('.tri-grid'),document.querySelector('.tri-head h2')?.textContent]);
await p.screenshot({path:`/tmp/wq3/ci-sos-${tag}.png`});
await p.click('#sos-back');await p.waitForTimeout(200);out[tag+'back']=!!await p.$('#sr-new');
out[tag+'ovf']=await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).length);
await p.close();}
console.log(JSON.stringify({out,errs},null,1));await b.close()})();
