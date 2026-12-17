const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{window.__log=[];const o=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){window.__log.push(Math.round(performance.now()/100)/10);return o.apply(this,a)};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/#breathe');await W(1200);
await p.evaluate(()=>{window.__log=[]});await p.click('#br-go');const t0=await p.evaluate(()=>performance.now()/1000);await W(16500);await p.click('#br-go');
const log=await p.evaluate(()=>window.__log);console.log(JSON.stringify({t0:Math.round(t0*10)/10,log,errs}));await b.close();})();
