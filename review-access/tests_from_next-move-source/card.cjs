const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.waitForTimeout(400);await p.click('button.chip[data-gf="safe"]');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const c=document.querySelector('.g-sec.safe .sec-card');return {open:c?.open,rules:c?.querySelectorAll('.qr-rules li').length,tels:[...(c?.querySelectorAll('a[href^="tel:"]')||[])].map(a=>a.getAttribute('href')),n:document.querySelectorAll('.g-sec.safe .g-grid > *').length}});
const el=await p.$('.g-sec.safe');await el.screenshot({path:'/tmp/wq3/card.png'});
await p.click('.g-sec.safe .sec-card summary');const closed=await p.evaluate(()=>!document.querySelector('.g-sec.safe .sec-card').open);
console.log(JSON.stringify({r,closed,errs}));await b.close()})();
