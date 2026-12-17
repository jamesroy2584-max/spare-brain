const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{const d=localStorage.__d;if(!d)return;const D=Date,T=new D(d+'T12:00:00').getTime()-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+T]))}static now(){return D.now()+T}};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={t:[]};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.clk.rpg=Object.assign(S.clk.rpg||{},{on:true,fl:12,best:12,seen:Date.now(),evP:null,pk:null});S.clk.gob=S.clk.gob||{n:{}};S.clk.gob.intro={};S.clk.mode='wrap';localStorage.nextmove=JSON.stringify(S);localStorage.__d='2026-04-02';});
for(let i=0;i<3;i++){await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1300);const t=await p.$eval('#hc-t',e=>e.textContent).catch(()=>null);o.t.push(t);if(t){if(i==1)await p.screenshot({path:'/tmp/wq3/v167-fishc.png'});await p.click('[data-hc="ok"]');await p.waitForTimeout(300);}}
// holiday off: no card
await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(()=>{const S=JSON.parse(localStorage.nextmove);S.clk.gob.intro={};S.clk.gob.hol=false;localStorage.nextmove=JSON.stringify(S);});
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1300);o.off=await p.isVisible('#hc-wrap');
console.log(JSON.stringify({o,errs}));await b.close();})();
