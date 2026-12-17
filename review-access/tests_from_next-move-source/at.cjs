const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ERR=[];
for (const [vp,tag] of [[{width:390,height:844},'m'],[{width:1280,height:900},'d']]){
const ctx=await b.newContext({serviceWorkers:'block',viewport:vp});const p=await ctx.newPage();p.on('pageerror',e=>ERR.push(e.message));
await p.goto('http://localhost:8777/');await p.click('.tabs [data-view=list]');await p.click('#t3-demo');
const t3=await p.textContent('.top3'); if(tag==='m') console.log('T3:',t3.replace(/\s+/g,' ').slice(0,300));
await p.click('.tabs [data-view="list"]'); await p.waitForTimeout(300);
const lt=await p.textContent('main'); if(!/at 8 PM|Was due at 8 PM/i.test(lt)) ERR.push('list no time');
// new task with time only
await p.click('[data-act="add"] >> nth=0'); await p.fill('#f-title','Take evening meds');
await p.click('#f-at-s button:has-text("3 PM")'); if(await p.inputValue('#f-at')!=='15:00') ERR.push('chip');
await p.screenshot({path:`/tmp/wq3/at-${tag}.png`});
await p.click('#f-remind'); const w=await p.textContent('#rm-when'); console.log(tag,'RM:',w);
if(!/3:00 PM/.test(w)) ERR.push('rm time '+w);
const pv=await p.textContent('#rm-prev'); if(!/at 3 PM/.test(pv)) ERR.push('details '+pv.slice(0,80));
const st=await p.evaluate(()=>1); 
await p.evaluate(()=>document.querySelector('#remind').open&&document.querySelector('#remind').close());
await p.click('#ed-form button[type=submit]');
const tk=await p.evaluate(()=>JSON.parse(Object.values(localStorage).find(v=>v.includes('Take evening meds'))).tasks.find(t=>t.title==='Take evening meds'));
console.log(tag,'saved',tk.due,tk.at); if(tk.at!=='15:00'||!tk.due) ERR.push('save');
await ctx.close();}
console.log('ERR',ERR);await b.close();})();
