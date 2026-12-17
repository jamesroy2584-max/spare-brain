const { chromium } = require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8777/?qa');await p.waitForTimeout(800);
const ids=['elise','mountain','toccata','chopin','green','jingle','silent','carol','auld','morning','enter','yankee'];
const b64=await p.evaluate(async(ids)=>{const B=window.NMBox();const sr=44100;const parts=[];
 for(const id of ids){const t=B.tune(id);const n=Math.min(t.ph.length,4);let len=0;for(let i=0;i<n;i++)len+=t.ph[i].reduce((a,x)=>a+x[1],0)*t.beat;len+=1.6;
  const ac=new OfflineAudioContext(1,Math.ceil(sr*len),sr);
  // simulate presses: schedule each phrase at its own start by temporarily shifting currentTime via suspend
  let at=0;for(let i=0;i<n;i++){const d=t.ph[i].reduce((a,x)=>a+x[1],0)*t.beat;const s=at;ac.suspend(s).then(()=>{B.play(ac,'box.'+id,0.8,'phrase');ac.resume();});at+=d;}
  if(n===0)continue;B.pos.list='';parts.push(await ac.startRendering());}
 let tot=parts.reduce((a,x)=>a+x.length+sr*0.5,0);const out=new Float32Array(tot);let o=0;for(const x of parts){out.set(x.getChannelData(0),o);o+=x.length+sr*0.5;}
 const buf=new ArrayBuffer(44+out.length*2),v=new DataView(buf);const w=(s,i)=>{for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k))};
 w('RIFF',0);v.setUint32(4,36+out.length*2,true);w('WAVE',8);w('fmt ',12);v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w('data',36);v.setUint32(40,out.length*2,true);
 for(let i=0;i<out.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,out[i]))*32767,true);
 let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s);},ids);
fs.writeFileSync('/tmp/wq/sm/box.wav',Buffer.from(b64,'base64'));await b.close();})();
