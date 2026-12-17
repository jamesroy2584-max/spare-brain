const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:412,height:917},deviceScaleFactor:2,serviceWorkers:'block'})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));const o={};const W=(t=300)=>p.waitForTimeout(t);
await p.goto('http://localhost:8777/?qa#wrap');await W(900);await p.dispatchEvent('#bw-grid .bw-b:not(.pp)','pointerdown');await W(300);
const seed=async(x)=>{await p.goto('http://localhost:8777/manifest.webmanifest');await p.evaluate((x)=>{const S=JSON.parse(localStorage.nextmove);Object.assign(S.clk.rpg,{on:true,atk:true,seen:Date.now(),evP:null,sto:false,hp:null,pk:null,dq:null,fl:16,best:16,top:16,pr:0},x);S.clk.bwa='off';S.clk.snd='off';localStorage.nextmove=JSON.stringify(S);},x);await p.goto('http://localhost:8777/?qa#wrap');await W(1200);};
for(const id of ['val','stp','eas','j4','pir','wlf','tks'])for(const fl of [1,5]){
 let seen=new Set();for(let t=0;t<(fl==1?4:1);t++){await seed({wg:{fl,id}});
 const m=await p.evaluate(()=>window.__bwm.CR.qa().m);
 for(const [i,k] of Object.entries(m)){await p.dispatchEvent(`#bw-grid [data-bw="${i}"]`,'pointerdown');await W(60);seen.add(k);}
 await W(500);await p.screenshot({path:`/tmp/wq3/v161f-${id}${fl}-${t}.png`});}
 o[id+fl]=[...seen];}
console.log(JSON.stringify({o,errs},null,1));await b.close();})();
