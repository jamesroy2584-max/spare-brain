const { chromium } = require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext()).newPage();await p.goto('http://localhost:8777/');await p.waitForTimeout(500);
const arr=await p.evaluate(async()=>{const G=NMGob(),sr=44100,ks=G.TYPES.map(t=>t[0]),gap=1.5,oac=new OfflineAudioContext(1,sr*(ks.length*gap+0.5),sr);
const real=oac.currentTime;ks.forEach((k,i)=>{const d=oac.createDelay(20);d.delayTime.value=i*gap+0.2;d.connect(oac.destination);G.scream(oac,k,0.9,d);});const bf=await oac.startRendering();return Array.from(bf.getChannelData(0));});
const sr=44100,n=arr.length,buf=Buffer.alloc(44+n*2);buf.write('RIFF',0);buf.writeUInt32LE(36+n*2,4);buf.write('WAVEfmt ',8);buf.writeUInt32LE(16,16);buf.writeUInt16LE(1,20);buf.writeUInt16LE(1,22);buf.writeUInt32LE(sr,24);buf.writeUInt32LE(sr*2,28);buf.writeUInt16LE(2,32);buf.writeUInt16LE(16,34);buf.write('data',36);buf.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++)buf.writeInt16LE(Math.max(-32767,Math.min(32767,Math.round(arr[i]*1.6*32767))),44+i*2);fs.writeFileSync('/tmp/wq/gob.wav',buf);await b.close();})();
