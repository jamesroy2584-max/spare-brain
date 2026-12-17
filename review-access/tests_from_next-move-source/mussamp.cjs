const { chromium } = require('/home/user/node_modules/playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('http://localhost:8777/?qa#wrap');await p.waitForTimeout(900);
const list=[['packing',{}],['foam',{}],['tape',{}],['vault',{}],['packing',{boss:1}],['wing',{}],['xmas',{}],['stpat',{}],['thanks',{}],['winter',{night:1}]];
const b64=await p.evaluate(async(list)=>{const Q=window.__bwm;Q.S().clk.bwmv=0.4;Q.S().clk.bwmb='soft';const sr=44100,seg=9,parts=[];
 for(const [k,o] of list){const ac=new OfflineAudioContext(1,sr*seg,sr);Q.BWM.render(ac,k,o);const d=(await ac.startRendering()).getChannelData(0);const f=sr*0.8;for(let i=0;i<f;i++){d[d.length-1-i]*=i/f;}parts.push(d);parts.push(new Float32Array(sr*0.5));}
 const n=parts.reduce((a,x)=>a+x.length,0),buf=new ArrayBuffer(44+n*2),v=new DataView(buf);const w=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
 let o=44,pk=0;for(const x of parts)for(let i=0;i<x.length;i++){pk=Math.max(pk,Math.abs(x[i]));v.setInt16(o,Math.max(-1,Math.min(1,x[i]))*32767,true);o+=2;}
 let s='';const u=new Uint8Array(buf);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return [btoa(s),pk];},list);
console.log('peak',b64[1]);fs.writeFileSync('/tmp/wq3/chip.wav',Buffer.from(b64[0],'base64'));await b.close();})();
