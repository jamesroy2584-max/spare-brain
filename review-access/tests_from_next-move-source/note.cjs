const {chromium}=require('/home/user/node_modules/playwright');
const notes=["I think my home is being invaded by the supernatural","someone broke in downstairs","my back really hurts","the house feels haunted","Kitchen's a mess","xyzzy plover","exhausted and sad","Bills to pay"];
(async()=>{const b=await chromium.launch();const errs=[];const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(600);await p.click('#t3-demo');
for(const n of notes){ if(await p.$('#b-resit'))await p.click('#b-resit');else await p.click('#sr-new');await p.waitForTimeout(100);
 await p.click('.sr-o >> text=1 hour');await p.waitForTimeout(250);await p.click('.sr-o >> text=Some >> nth=0');await p.waitForTimeout(250);await p.click('.sr-o >> text=Home');await p.waitForTimeout(250);await p.click('.sr-o >> text=Feeling OK');await p.waitForTimeout(300);
 await p.click('.sr-o[data-o="fine"]');await p.fill('#sr-note',n);await p.click('#sr-finish');await p.waitForTimeout(400);
 const r=await p.evaluate(()=>({read:document.querySelector('.read-t')?.textContent,call:document.querySelector('.read-call')?.textContent,nm:document.querySelector('.read .muted.sm')?.textContent||"",first:document.querySelector('main > section:nth-of-type(2), .gcard')?.querySelector?.('.gc-t, h1, h2')?.textContent,gc:document.querySelector('.gcard .gc-t')?.textContent,big:!!document.querySelector('.gcard.big'),others:[...document.querySelectorAll('.also .g-grid.sm > *')].map(x=>x.textContent.slice(0,30))}));
 console.log(n,'=>',JSON.stringify(r));
 if(n.includes('supernatural'))await p.screenshot({path:'/tmp/wq3/note-super.png',fullPage:true});}
console.log('errs',errs);await b.close()})();
