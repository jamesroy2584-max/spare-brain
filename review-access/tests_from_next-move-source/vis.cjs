const { chromium } = require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:900},deviceScaleFactor:1.5});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/goblins.js');
await p.setContent('<body style="background:#111;color:#eee;font:13px sans-serif;margin:8px"><div id=g style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px"></div></body>');
await p.addScriptTag({url:'http://localhost:8777/goblins.js'});await p.addScriptTag({url:'http://localhost:8777/visitors.js'});
const out=await p.evaluate(async()=>{const G=NMVisitors(NMGob(),()=>true);document.getElementById('g').innerHTML=G.VIS.map(v=>`<div style="text-align:center;background:#2a2d33;border-radius:12px;padding:6px"><div style="width:110px;height:110px;margin:auto;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4a4f58,#2a2d33)">${G.face(v[0])}</div>${v[1]}<br><span style="color:#999">${v[6]}</span></div>`).join('');
 document.querySelectorAll('svg').forEach(s=>{s.style.width='110px';s.style.height='110px'});
 // peaks
 const pk={};for(const k of [...G.VIS.map(v=>v[0]),'grum','shriek','gold']){const ac=new OfflineAudioContext(1,44100*2.2,44100);G.scream(ac,k,1);const buf=await ac.startRendering();const d=buf.getChannelData(0);let m=0,s2=0,nan=false;for(const x of d){if(isNaN(x))nan=true;const a=Math.abs(x);if(a>m)m=a;s2+=x*x}pk[k]=[+m.toFixed(2),+Math.sqrt(s2/d.length).toFixed(3),nan]}
 const seasons=['2026-10-20','2026-11-27','2026-12-05','2026-12-31','2027-01-01','2027-02-10','2027-03-17','2027-03-25','2027-07-04','2026-08-01','2026-11-02','2026-12-27'].map(d=>[d,(G.season(new Date(d+'T12:00'))||{}).k||null]);
 return {pk,seasons};});
await p.screenshot({path:'/tmp/g19/vis_sheet.png',fullPage:true});console.log(JSON.stringify(out));console.log('errs',errs);await b.close();})();
