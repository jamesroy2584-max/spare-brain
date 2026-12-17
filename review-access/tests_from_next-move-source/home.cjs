const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const errs=[];const out={};
for(const [w,h,tag] of [[390,844,'m'],[1280,900,'d']]){const p=await (await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.click('#t3-demo');await p.click('#sr-new');for(let i=0;i<4;i++){await p.click('#sr-skip');await p.waitForTimeout(60);}await p.click('#sr-finish');await p.waitForTimeout(300);
if(tag==='m')await p.screenshot({path:'/tmp/wq3/home-plan.png'});
await p.click('#b-home');await p.waitForTimeout(300);out[tag+'start']=[!!await p.$('.top3 .t3'),!!await p.$('#sr-new')];
await p.reload();await p.waitForTimeout(600);out[tag+'reload']=!!await p.$('#sr-new');
await p.click('#sr-new');for(let i=0;i<4;i++){await p.click('#sr-skip');await p.waitForTimeout(60);}await p.click('#sr-finish');await p.waitForTimeout(300);await p.click('#b-home');await p.waitForTimeout(200);await p.click('.t-undo');await p.waitForTimeout(300);out[tag+'undo']=!!await p.$('.read');}
console.log(JSON.stringify({out,errs}));await b.close()})();
