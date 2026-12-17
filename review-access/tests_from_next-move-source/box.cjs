const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const r={};const errs=[];
const ctx=await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block',isMobile:true,hasTouch:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
const E=(src)=>p.evaluate(`(async()=>{const Q=window.__box,$=(s)=>document.querySelector(s);${src}})()`);
await p.goto('http://localhost:8777/?qa#click');await p.waitForTimeout(900);
r.open=await E(`return [$('#clk').open,Q.S().clk.mode,!!$('#clk-offer'),$('#clk-offer')?.innerText]`);
await p.screenshot({path:'/tmp/wq3/box_offer.png'});
await p.click('#clk-offer [data-bo="yes"]');await p.waitForTimeout(300);
r.on=await E(`return [Q.S().clk.snd,Q.S().clk.boxSeen,!!$('#clk-offer')]`);
for(let i=0;i<4;i++){await p.dispatchEvent('#clk-btn','pointerdown');await p.dispatchEvent('#clk-btn','pointerup');await p.waitForTimeout(250);}
await p.click('#clk-btn');await p.waitForTimeout(200);
r.now=await E(`return [$('#clk-now').textContent,JSON.stringify(Q.BOX.pos),Q.ac()&&Q.ac().state]`);
await p.screenshot({path:'/tmp/wq3/box_play.png'});
await E(`Q.mode('wrap');Q.mode('click')`);r.reask=await E(`return !!$('#clk-offer')`);
await E(`Q.S().clk.boxSeen='';Q.S().clk.snd='thock';Q.offer()`);r.again=await E(`return !!$('#clk-offer')`);
await p.click('#clk-offer [data-bo="never"]');await E(`Q.S().clk.boxSeen='';Q.offer()`);r.never=await E(`return [!!$('#clk-offer'),Q.S().clk.snd]`);
await p.click('[data-tsp="#clk-board"]');await p.waitForTimeout(300);
await p.click('#clk-board [data-sb="box.elise"]');await p.waitForTimeout(200);
await p.click('#clk-board [data-boxn="note"]');await p.waitForTimeout(100);
for(let i=0;i<3;i++){await E(`Q.snd(true)`);}
r.note=await E(`return [$('#clk-now').textContent,JSON.stringify(Q.BOX.pos),$('#clk-sb').textContent]`);
await p.screenshot({path:'/tmp/wq3/box_board.png'});
await p.$eval('#clk-board',e=>e.scrollIntoView());await p.screenshot({path:'/tmp/wq3/box_board2.png',fullPage:false});
r.seasons=await E(`const o={};for(const [d,exp] of [['2026-10-15','hal'],['2026-11-29','fall'],['2026-12-10','xmas'],['2026-12-30','ny'],['2027-01-05','ny'],['2027-01-20','win'],['2027-02-10','val'],['2027-04-01','spr'],['2027-07-04','sum'],['2027-09-10','fall']]){const s=Q.BOX.season(new Date(d+'T12:00'));o[d]=s===exp?'ok':s;}return o;`);
r.levels=await E(`const out={};for(const t of Q.BOX.TUNES){const ac=new OfflineAudioContext(1,44100*8,44100);Q.BOX.pos.list='';for(let i=0;i<1;i++)Q.BOX.play(ac,'box.'+t.id,0.8,'phrase');const buf=await ac.startRendering();const d=buf.getChannelData(0);let pk=0;for(let i=0;i<d.length;i++){const a=Math.abs(d[i]);if(a>pk)pk=a;}out[t.id]=+pk.toFixed(2);}return out;`);
console.log(JSON.stringify(r,null,1));console.log('errs',errs);await b.close();})();
