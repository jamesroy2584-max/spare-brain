const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});
await ctx.addInitScript(()=>{const d=localStorage.__d;if(!d)return;const D=Date,T=new D(d+'T12:00:00').getTime()-D.now();window.Date=class extends D{constructor(...a){super(...(a.length?a:[D.now()+T]))}static now(){return D.now()+T}};});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};
await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown').catch(()=>{});await p.waitForTimeout(300);
const seed=async(d,on)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate(([d,on])=>{const S=JSON.parse(localStorage.nextmove);S.clk.rpg=Object.assign(S.clk.rpg||{},{on,fl:12,best:12,atk:true,seen:Date.now(),evP:null,pk:null});S.clk.gob=S.clk.gob||{n:{}};S.clk.gob.intro={};S.clk.mode='wrap';localStorage.nextmove=JSON.stringify(S);localStorage.__d=d;},[d,on]);};
for (const [d,on,tag] of [['2026-12-01',true,'xmas'],['2026-10-20',true,'hal'],['2026-04-02',false,'fish']]) {
  await seed(d,on); await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1400);
  o[tag]={shown:await p.isVisible('#hc-wrap'),t:await p.$eval('#hc-t',e=>e.textContent).catch(()=>null),li:await p.$$eval('.hc-l li',a=>a.map(x=>x.textContent.slice(0,90))).catch(()=>null)};
  await p.screenshot({path:`/tmp/wq3/v167-${tag}.png`});
  await p.click('[data-hc="ok"]');await p.waitForTimeout(300); o[tag].gone=!(await p.isVisible('#hc-wrap'));
  await p.reload();await p.waitForTimeout(1200); o[tag].again=await p.isVisible('#hc-wrap');
}
await seed('2026-12-01',true);await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(1400);await p.click('[data-hc="ok"]');await p.waitForTimeout(300);
await p.click('#bwg-menu');await p.waitForTimeout(300);await p.click('#bw-calb');await p.waitForTimeout(300);
o.calBtn=await p.isVisible('[data-cal-hc]'); if(o.calBtn){await p.click('[data-cal-hc]');await p.waitForTimeout(300);o.reread=await p.isVisible('#hc-wrap');await p.click('[data-hc="cal"]');await p.waitForTimeout(400);o.calOpen=await p.isVisible('#bw-cal');}
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
