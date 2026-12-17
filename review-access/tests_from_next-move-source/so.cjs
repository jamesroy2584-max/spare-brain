const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];
for (const [n,vp] of [['m',{width:375,height:800}],['d',{width:1280,height:850}]]){const p=await (await b.newContext({viewport:vp,serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(n+e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(400);
await p.click('.tabs [data-view="more"]');await p.click('#m-demo');await p.waitForTimeout(300);
await p.click('.tabs [data-view="brief"]');await p.click('#sr-new');
const pick=async(t)=>{await p.click(`.sr-o >> text=${t}`);await p.waitForTimeout(150);};
await pick('1 hour');await pick('Some');await pick('Home');await pick('Some pain or symptoms');await p.click('.sr-o >> text=Overwhelmed');await p.click('.sr-o >> text=Hungry');
await p.fill('#sr-note','Back is sore');await p.click('#sr-finish');await p.waitForTimeout(500);
console.log(n,'note',await p.textContent('.second .muted.sm'));
await p.click('.sent summary');await p.waitForTimeout(200);
if(n==='m')console.log(await p.textContent('.sent pre'));
const href=await p.getAttribute('.second a.ask','href');console.log(n,'href len',href.length, decodeURIComponent(href).includes('Back is sore'));
await p.locator('.second').screenshot({path:`/tmp/wq3/second-${n}.png`});
console.log(n,'overflow',await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth));}
console.log('ERR',errs);await b.close();})();
