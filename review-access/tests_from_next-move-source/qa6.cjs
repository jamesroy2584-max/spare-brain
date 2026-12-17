const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [name,vp] of [['m',{width:375,height:800}],['d',{width:1300,height:850}]]){
const ctx=await b.newContext({viewport:vp});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+' '+e.message));
await p.goto('http://localhost:8777/');await p.evaluate(()=>navigator.serviceWorker.ready);
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=more]'));
await p.waitForFunction(()=>document.querySelector('#m-off')?.innerText.includes('Ready offline'),{timeout:60000});
console.log(name,'status:',(await p.innerText('#m-off')).split('\n')[0]);
await p.screenshot({path:`/tmp/wq3/${name}-off-more.png`});
await ctx.setOffline(true);await p.reload();await p.waitForTimeout(800);
console.log(name,'offline title',await p.title(), 'font', await p.evaluate(()=>document.fonts.check('800 20px "Cabinet Grotesk"')));
await p.click('.tabs [data-view=tools]').then(()=>p.click('[data-tool=guides]'));await p.fill('#g-q','snake');await p.waitForTimeout(300);await p.click('.gtile >> nth=0');await p.waitForTimeout(800);
console.log(name,'img ok',await p.$eval('.guide img',i=>i.complete&&i.naturalWidth>0),'ask note',await p.$$eval('.off-note',x=>x.length));
const all=await p.evaluate(async()=>{const c=await caches.open('nm-v107');return (await c.keys()).length});console.log(name,'cached',all);
await p.screenshot({path:`/tmp/wq3/${name}-off-guide.png`});await ctx.close();}
console.log('ERRORS',errs);await b.close();})();
