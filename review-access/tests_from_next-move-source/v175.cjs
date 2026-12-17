const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message+' @ '+(e.stack||'').split('\n').slice(1,3).join(' | ')));
const hide=()=>p.evaluate(()=>document.querySelectorAll('.toast').forEach(t=>t.style.visibility='hidden'));
const shot=async(n)=>{await hide();await p.screenshot({path:'/tmp/wq3/v175-'+n+'.png',fullPage:true});};
await p.goto('http://localhost:8777/?qa');await p.waitForTimeout(900);
await p.evaluate(()=>{const S=JSON.parse(localStorage.getItem('nextmove'));delete S.ns;S.clk=S.clk||{};S.clk.gob=S.clk.gob||{};S.clk.gob.intro={"xmas-2026-12-01":1};localStorage.setItem('nextmove',JSON.stringify(S));});
await p.reload();await p.waitForTimeout(700);
await p.click('.tabs [data-view=health]');await p.waitForTimeout(400);
const row=await p.locator('.sf-hub .hb-row').last().innerText();console.log('ROW',row);
await p.locator('.sf-hub').screenshot({path:'/tmp/wq3/v175-hub.png'});
await p.click('[data-go-nf]');await p.waitForTimeout(300);await shot('1safe');
await p.click('[data-nf=next]');
for(const k of ['legs','feet'])await p.click(`[data-nfw=${k}]`);await shot('2where');await p.click('[data-nf=next]');
for(const k of ['muff','burn','touch','urge'])await p.click(`[data-nfe=${k}]`);await shot('3feel');await p.click('[data-nf=next]');
await p.click('[data-nfr=brush][data-v=less]');await p.click('[data-nfr=cool][data-v=same]');await p.click('[data-nfr=press][data-v=better]');await shot('4test');await p.click('[data-nf=next]');
for(const q of ['q1','q2','q3','q4'])await p.click(`[data-nfr=${q}][data-v=y]`);await p.click('[data-nfr=cramp][data-v=n]');await shot('5rls');await p.click('[data-nf=next]');
await p.click('[data-nfr=dur][data-v=months]');await p.click('[data-nfr=both][data-v=hurts]');await p.click('[data-nfr=heat][data-v=y]');await shot('6when');await p.click('[data-nf=next]');
await p.waitForTimeout(300);await shot('7plan');
const h=await p.evaluate(()=>({h1:document.querySelector('h1').textContent,pats:[...document.querySelectorAll('.nf-pat h2')].map(x=>x.textContent),say:document.querySelector('#nf-say')?.textContent}));console.log(JSON.stringify(h,null,1));
await p.click('[data-nf=save]');await p.waitForTimeout(300);
const ns=await p.evaluate(()=>JSON.parse(localStorage.getItem('nextmove')).ns);console.log('NS',JSON.stringify(ns));
// back via in-app back twice should not break
await p.click('[data-nf=done]');await p.waitForTimeout(300);console.log('after done view',await p.evaluate(()=>document.body.dataset.view));
// flag path
await p.click('[data-go-nf]');await p.click('[data-nff=new]');await shot('8flag');await p.click('[data-nf=goon]');console.log('goon view h1',await p.locator('h1').innerText());
// guide link
await p.goto('http://localhost:8777/?qa#nerve');await p.waitForTimeout(700);console.log('hash view',await p.evaluate(()=>document.body.dataset.view));
// doctor summary
await p.goto('http://localhost:8777/?qa#hx');await p.waitForTimeout(900);
await p.evaluate(()=>{const w=document.getElementById('hc-wrap');if(w)w.remove()});const sum=await p.evaluate(()=>document.querySelector('.hx-sum')?.textContent||'');console.log('SUM has nerve:',/Nerve and skin check/.test(sum),sum.match(/Nerve and skin check[^\n]*/)?.[0]);
// pain finder button
await p.goto('http://localhost:8777/?qa#hurt');await p.waitForTimeout(700);
console.log('pf safe link',await p.locator('[data-pf=nf]').count());
await p.click('[data-pf=next]');await p.click('[data-pfw=feet]');await p.click('[data-pf=next]');await p.click('[data-pfe=nerve]');await p.click('[data-pf=next]');await p.click('[data-pf=next]');await p.click('[data-pf=next]');await p.waitForTimeout(200);
console.log('pf plan nf btn',await p.locator('[data-pf=nf]').count());await p.locator('[data-pf=nf]').click();await p.waitForTimeout(300);console.log('to nf',await p.evaluate(()=>document.body.dataset.view));
// qa cases
const qa=await p.evaluate(()=>{const g=(o)=>window.__nf.guess({where:[],feel:[],t:{},r:{},...o});return {dunno:g({feel:['dunno']}),pins:g({feel:['pins']}),pinsHurt:g({feel:['pins'],both:'hurts'}),hug:g({feel:['tight'],where:['trunk']}),cramp:g({where:['legs'],r:{q1:'y',q2:'y',q3:'y',q4:'y',cramp:'y'}}),rls3:g({r:{q1:'y',q2:'y',q3:'y'}}),brushHurt:g({t:{brush:'hurt'}})}});console.log(JSON.stringify(qa));
console.log('ERRS',JSON.stringify(errs));await b.close();})();
