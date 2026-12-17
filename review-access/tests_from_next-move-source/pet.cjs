const {chromium}=require('/home/user/node_modules/playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8777/');await p.waitForTimeout(800);await p.evaluate(()=>navigator.serviceWorker?.getRegistrations().then(r=>r.forEach(x=>x.unregister())));
const ids="safeloop safegut safeaware safeapproach safetalk safeflinch safefight safecane safekids safeteens safewomen safelgbt safehate safebystand safedv safeolder safeafter safedrills safehome safecar safework safebully safecyber".split(" ");const bad=[];
for(const id of ids){await p.goto('about:blank');await p.goto('http://localhost:8777/#g='+id);await p.waitForTimeout(700);const r=await p.evaluate(()=>({h:document.querySelector('h1')?.textContent,img:document.querySelector('main img, img')?.naturalWidth,src:document.querySelectorAll('.srcs a').length}));if(!r.h||r.img<100||!r.src)bad.push([id,r]);if(id==="safecane")await p.screenshot({path:'/tmp/wq3/safecane.png',fullPage:true});}
await p.goto('about:blank');await p.goto('http://localhost:8777/');await p.waitForTimeout(900);await p.click('.tabs [data-view="guides"]');await p.waitForTimeout(500);
const n=await p.evaluate(()=>[document.querySelector('.list-h p')?.textContent.slice(0,16),document.querySelector('.g-sec.safe h2')?.textContent,document.querySelectorAll('.g-sec.safe .g-grid > *').length]);
await p.fill('#g-q','cane self defense');await p.waitForTimeout(500);const hits=await p.$$eval('.g-grid > *',a=>a.slice(0,4).map(x=>x.textContent.slice(0,40)));
console.log(JSON.stringify({bad,n,hits,errs}));await b.close()})();
