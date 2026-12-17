const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,serviceWorkers:'block',permissions:['camera','microphone']});
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('c:'+m.text())});p.on('response',r=>{if(r.status()>=400)errs.push(r.status()+' '+r.url())});const o={};
const W=(ms)=>p.waitForTimeout(ms);
const tilt=(x,y,z,beta,gamma)=>p.evaluate(([x,y,z,beta,gamma])=>{for(let i=0;i<40;i++){dispatchEvent(new DeviceOrientationEvent('deviceorientation',{alpha:0,beta,gamma}));dispatchEvent(new DeviceMotionEvent('devicemotion',{accelerationIncludingGravity:{x,y,z}}));}},[x,y,z,beta,gamma]);
const ov=()=>p.evaluate(()=>{const d=document.querySelector('#kit');return [document.documentElement.scrollWidth>innerWidth, d? d.querySelector('#kit-b').scrollWidth>d.querySelector('#kit-b').clientWidth:false]});
await p.goto('http://localhost:8777/');await W(900);
await p.click('nav [data-view="tools"]').catch(async()=>{await p.click('[data-view="tools"]')});await W(500);
o.tiles=await p.$$eval('[data-kit]',a=>a.map(x=>x.dataset.kit));o.ovTools=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
await p.screenshot({path:'/tmp/wq3/k-tools.png',fullPage:true});
// flashlight
await p.click('[data-kit="flash"]');await W(400);o.flOpen=await p.$eval('#kit',d=>d.open);
await p.screenshot({path:'/tmp/wq3/k-flash.png'});
await p.click('[data-flm="sos"]');await W(300);await p.click('[data-flc="red"]');await W(300);o.flBg=await p.$eval('#fl-light',e=>e.style.background);
await p.click('[data-flm="strobe"]');await W(300);o.warn=await p.$('.kit-warn')!=null;
await p.screenshot({path:'/tmp/wq3/k-flash2.png'});
await p.click('[data-flm="on"]');await p.click('#fl-light',{position:{x:200,y:60}});await W(200);o.bare=await p.$eval('#kit',d=>d.classList.contains('bare'));
await p.click('#fl-light',{position:{x:200,y:60}});await W(200);
await p.click('[data-flr]');await W(1200);o.rear=await p.$eval('#fl-rear-row',e=>e.textContent);o.ov1=await ov();
await p.click('#kit-x');await W(300);o.closed=await p.$eval('#kit',d=>!d.open);
// level
await p.click('[data-kit="level"]');await W(300);await tilt(0,0,9.81,0,0);await W(300);
o.lvFlat=await p.$eval('#lv-a',e=>e.textContent)+' | '+await p.$eval('#lv-st',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-level.png'});
// tilt: right side high. up vector has +x component -> gravity reading (Android positive up) x>0
await tilt(0.5,0,9.8,0,-2.9);await W(300);o.lvTilt=await p.$eval('#lv-a',e=>e.textContent)+' | '+await p.$eval('#lv-st',e=>e.textContent)+' | '+await p.$eval('#lv-sl',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-level2.png'});
await tilt(0.3,9.8,0,90,0);await W(300);o.lvEdge=await p.$eval('#lv-a',e=>e.textContent)+' | '+await p.$eval('#lv-st',e=>e.textContent)+' | '+await p.$eval('#lv-sl',e=>e.textContent)+' | edgeShown '+await p.$eval('#lv-e',e=>!e.hidden);
await p.screenshot({path:'/tmp/wq3/k-level3.png'});
await p.click('#lv-cal');await W(200);await p.screenshot({path:'/tmp/wq3/k-levelcal.png'});
await p.click('[data-cx]');o.ov2=await ov();
// help toggle
await p.click('#kit-hb');await W(200);await p.screenshot({path:'/tmp/wq3/k-how.png'});
// plumb
await p.evaluate(()=>{location.hash='';});
await p.click('#kit-x');await p.click('[data-kit="plumb"]');await W(300);await tilt(-0.4,9.8,0.6,86,2.3);await W(300);
o.pb=[await p.$eval('#pb-lr',e=>e.textContent),await p.$eval('#pb-lrt',e=>e.textContent),await p.$eval('#pb-fb',e=>e.textContent),await p.$eval('#pb-fbt',e=>e.textContent),await p.$eval('#pb-sw',e=>e.getAttribute('transform'))];
await p.screenshot({path:'/tmp/wq3/k-plumb.png'});
await p.click('#pb-cam');await W(1500);await tilt(0.5,9.8,0,90,-2.9);await W(300);o.cam=await p.$eval('#cam-a',e=>e.textContent).catch(e=>'noel');
await p.screenshot({path:'/tmp/wq3/k-cam.png'});
// ruler
await p.click('#kit-x');await p.click('[data-kit="ruler"]');await W(400);o.ru=await p.$eval('#ru-v',e=>e.textContent);
const hb=await p.$('#ru-b');const bb=await hb.boundingBox();await p.mouse.move(bb.x+bb.width-30,bb.y+bb.height/2);await p.mouse.down();await p.mouse.move(bb.x+bb.width-30,bb.y+bb.height/2+80,{steps:5});await p.mouse.up();
o.ru2=await p.$eval('#ru-v',e=>e.textContent);await p.screenshot({path:'/tmp/wq3/k-ruler.png'});
await p.click('#ru-cal');await W(300);await p.screenshot({path:'/tmp/wq3/k-rucal.png'});await p.click('[data-rcr="quarter"]');await W(200);await p.click('#rc-ok');await W(300);o.ruCal=await p.$('.kit-warn')==null;
// mag
await p.click('#kit-x');await p.click('[data-kit="mag"]');await W(1500);o.mag=await p.$eval('#mag-v',v=>[v.videoWidth,v.style.transform]).catch(e=>'no');await p.click('[data-mgf="yb"]');await W(200);
await p.screenshot({path:'/tmp/wq3/k-mag.png'});
// compass
await p.click('#kit-x');await p.click('[data-kit="comp"]');await W(300);
await p.evaluate(()=>{for(let i=0;i<60;i++){const e=new DeviceOrientationEvent('deviceorientationabsolute',{alpha:90,beta:0,gamma:0,absolute:true});dispatchEvent(e);}});await W(300);
o.cp=await p.$eval('#cp-h',e=>e.textContent);await p.click('#cp-mk-b');await W(300);
await p.evaluate(()=>{for(let i=0;i<60;i++)dispatchEvent(new DeviceOrientationEvent('deviceorientationabsolute',{alpha:0,beta:0,gamma:0,absolute:true}))});await W(300);
o.cp2=await p.$eval('#cp-h',e=>e.textContent)+' | '+await p.$eval('#cp-s',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-comp.png'});
// sound
await p.click('#kit-x');await p.click('[data-kit="snd"]');await W(300);await p.click('#sd-go');await W(1500);o.snd=await p.$eval('#sd-n',e=>e.textContent)+' | '+await p.$eval('#sd-safe',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-snd.png'});
// shop
await p.click('#kit-x');await p.click('[data-kit="shop"]');await W(300);
await p.fill('#tm-in',"5' 3 7/16 + 2 1/8");o.tm=await p.$eval('#tm-r',e=>e.textContent)+' | '+await p.$eval('#tm-r2',e=>e.textContent);
await p.click('[data-tk="half"]');o.tmh=await p.$eval('#tm-in',e=>e.value)+' => '+await p.$eval('#tm-r',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-shop.png'});
await p.click('[data-smt="conc"]');await W(200);await p.fill('[data-cc="L"]','10');await p.fill('[data-cc="W"]','10');o.cc=await p.$eval('#cc-slab',e=>e.textContent)+' | '+await p.$eval('#cc-hole',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-conc.png',fullPage:false});
await p.click('[data-smt="conv"]');await W(200);await p.fill('#cv-v','12');o.cv=await p.$eval('#cv-out',e=>e.textContent.slice(0,120));
await p.click('[data-cvc="temp"]');await W(200);await p.fill('#cv-v','100');o.cvt=await p.$eval('#cv-out',e=>e.textContent);
await p.screenshot({path:'/tmp/wq3/k-conv.png'});o.ov3=await ov();
// back button closes
await p.goBack().catch(()=>{});await W(400);o.backClosed=await p.$eval('#kit',d=>!d.open);
// direct link
await p.goto('http://localhost:8777/#plumbbob');await W(1200);o.hash=await p.$eval('#kit',d=>d.open&&d.dataset.tool).catch(()=>'none');
o.store=await p.evaluate(()=>Object.keys(JSON.parse(localStorage.nextmove).kit||{}));
console.log(JSON.stringify({o,errs},null,1));await b.close()})();
