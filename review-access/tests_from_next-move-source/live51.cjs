const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext();const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('https://mynextmove.pplx.app/?v='+Date.now(),{waitUntil:'networkidle'});
const sw=await (await p.request.get('https://mynextmove.pplx.app/sw.js?x='+Date.now())).text();
const bj=await (await p.request.get('https://mynextmove.pplx.app/budget.js?x='+Date.now())).text();
const app=await (await p.request.get('https://mynextmove.pplx.app/app.js?x='+Date.now())).text();
console.log(JSON.stringify({title:await p.title(),ver:sw.match(/nm-v\d+/)[0],app:app.match(/APP_VER = "[^"]+"/)[0],ends:bj.includes('After a number of payments'),errs}));await b.close()})();
