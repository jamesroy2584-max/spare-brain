const {chromium}=require('/home/user/node_modules/playwright');
const fake=(iso)=>`(()=>{const R=Date,T=new R('${iso}T12:00:00').getTime(),o=R.now();class D extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-o));}static now(){return T+(R.now()-o);}};window.Date=D;})()`;
(async()=>{const b=await chromium.launch();const errs=[];const out={};
for(const [iso,k] of [['2027-09-17','pirate'],['2026-11-21','wolf'],['2027-05-01','wiz'],['2027-04-03','fishc']]){
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block'});await ctx.addInitScript(fake(iso));const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
 const set=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,x);localStorage.nextmove=JSON.stringify(S);},x);};
 await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(600);for(let i=0;i<5;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(60);}await p.waitForFunction(()=>JSON.parse(localStorage.nextmove||'{}').clk?.rpg);
 await set({fl:10,evP:null,atk:false});await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(700);
 for(let i=0;i<48;i++){if(await p.$('.bw-b.boss'))break;await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(10);}await p.waitForTimeout(400);
 out[k]=await p.$eval('.bw-b.boss',e=>e.getAttribute('aria-label')).catch(()=>null);await p.$eval('#bw-grid',e=>e.scrollIntoView({block:'center'}));
 // natural holiday frequency with fresh journal
 if(k==='pirate'){await p.screenshot({path:'/tmp/wq3/hol-boss.png'});}
 await ctx.close();}
console.log(JSON.stringify({out,errs}));await b.close()})();
