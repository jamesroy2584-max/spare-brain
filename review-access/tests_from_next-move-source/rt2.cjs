const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/#routines');await p.waitForTimeout(700);await p.click('[data-rt-pack=full]');await p.waitForTimeout(200);
await p.click('[data-go-trk]');await p.waitForTimeout(300);
await p.goto('http://localhost:8777/');await p.waitForTimeout(500);
await p.click('#sr-new');for(let i=0;i<8;i++){const s=await p.$('#sr-skip');if(!s)break;await s.click();await p.waitForTimeout(150);}
await p.waitForTimeout(500);console.log('brief card',!!await p.$('.rt-card'), await p.evaluate(()=>document.body.dataset.view));
await p.goto('http://localhost:8777/#hx');await p.waitForTimeout(600);
const lines=await p.evaluate(()=>document.body.innerText.includes('Daily routines'));
const btn=await p.$$eval('button',bs=>bs.map(b=>b.innerText).filter(t=>/summary|doctor/i.test(t)));console.log('hx buttons',btn);
console.log('errs',errs);await b.close();})();
