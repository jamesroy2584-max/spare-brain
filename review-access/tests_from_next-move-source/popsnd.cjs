const {chromium}=require('/home/user/node_modules/playwright');const fs=require('fs');
const src=fs.readFileSync('/home/user/workspace/wdidn/public/app.js','utf8');const a=src.indexOf('function bwPopSound');const b=src.indexOf('function bwSndPaint');
let fn=src.slice(a,b).replace('const ac = clkAudio();','const ac = AC;').replace('ac.currentTime + 0.002','T').replace('if (k === "classic") return clkSound(true, "pop");','');
(async()=>{const br=await chromium.launch();const p=await br.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
// UI test
await p.setViewportSize({width:390,height:844});await p.goto('http://localhost:8777/#wrap');await p.waitForTimeout(800);
const o={};o.btn=await p.textContent('#bw-sndb');await p.click('#bw-sndb');await p.waitForTimeout(300);o.opts=await p.$$eval('#bw-snd [data-bwp]',e=>e.map(x=>x.dataset.bwp));o.back=await p.$eval('#cr-back',e=>!e.hidden).catch(()=>'nb');
await p.click('[data-bwp=rand]');await p.waitForTimeout(150);o.btn2=await p.textContent('#bw-sndb');o.saved=await p.evaluate(()=>JSON.parse(localStorage.nextmove).clk.bwp);
await p.screenshot({path:'/tmp/wq3/pops.png'});
await p.click('#cr-back');await p.waitForTimeout(200);for(let i=0;i<12;i++){await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await p.waitForTimeout(30);}o.popped=await p.$$eval('.bw-b.pp',e=>e.length);
// render sampler
const b64=await p.evaluate(async(fn)=>{const sr=44100,order=["snap","snap","snap","crisp","crisp","crisp","bloop","bloop","bloop","cork","cork","cork","tiny","tiny","tiny"];const AC=new OfflineAudioContext(1,sr*(order.length*0.35+7*0.17+1),sr);
const n=sr*0.05,nb=AC.createBuffer(1,n,sr),d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2;
let T=0.3;const S={clk:{vol:0.8,bwp:"snap"}};const clkNoise=nb;let bwLastPop="";let bwAutoNow=false;
const f=new Function('AC','S','clkNoise','getT','let bwLastPop="";let bwAutoNow=false;let T;'+fn.replace('function bwPopSound(force) {','return function(force){T=getT();')+'');
const play=f(AC,S,clkNoise,()=>T);
order.forEach((k,i)=>{play(k);T+=(i%3==2)?0.6:0.22;});T+=0.4;for(let i=0;i<7;i++){play("rand");T+=0.17;}
const buf=await AC.startRendering();const x=buf.getChannelData(0);let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));
const dv=new DataView(new ArrayBuffer(44+x.length*2));const w=(o,s)=>[...s].forEach((c,i)=>dv.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');dv.setUint32(4,36+x.length*2,true);w(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,sr,true);dv.setUint32(28,sr*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,x.length*2,true);
for(let i=0;i<x.length;i++)dv.setInt16(44+i*2,Math.max(-1,Math.min(1,x[i]/Math.max(pk,1)*0.95))*32767,true);
let s='';const u=new Uint8Array(dv.buffer);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return [btoa(s),pk];},fn);
fs.writeFileSync('/tmp/wq3/pops.wav',Buffer.from(b64[0],'base64'));o.peak=b64[1];
console.log(JSON.stringify({o,errs}));await br.close()})();
