// PROTOTYPE: records the CSTI opening with its 3D office. Frames go to ./fr; ffmpeg joins them forwards then backwards into assets/csti-clip.mp4.
const {chromium}=require('playwright');const fs=require('fs');
const r=process.env.HOME+'/.cache/ms-playwright/';const exe=['chromium-1234/chrome-linux64/chrome','chromium-1234/chrome-linux/chrome','chromium-1228/chrome-linux64/chrome'].map(x=>r+x).find(fs.existsSync);
const N=+process.argv[2]||110;
(async()=>{const b=await chromium.launch({executablePath:exe,args:['--headless=new','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:1280,height:800}});
// Virtual time: real until frozen, then advances only when told, so slow rendering still gives smooth motion.
await p.addInitScript(()=>{const pn=performance.now.bind(performance),raf=requestAnimationFrame.bind(window),d0=Date.now()-pn();let v=null;window.__t=(x)=>{v=x==null?null:(v??pn())+x};const now=()=>v??pn();performance.now=now;Date.now=()=>d0+now();window.requestAnimationFrame=(f)=>raf(()=>f(now()))});
await p.goto('https://csticonsultoria.com.br',{waitUntil:'load',timeout:30000});await p.waitForTimeout(6000);
const t0=Date.now();for(let i=0;i<N;i++){const k=Math.min(1,Math.max(0,(i-26)/64));const e=k*k*(3-2*k);
await p.evaluate(y=>new Promise(ok=>{__t(50);scrollTo({top:y,behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(ok))}),1080*e);
await p.screenshot({path:`${__dirname}/fr/${String(i).padStart(3,'0')}.jpg`,type:'jpeg',quality:93});if(i%10==0)console.log(i,((Date.now()-t0)/1000).toFixed(1))}
await b.close();console.log('done')})();
