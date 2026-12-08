// Erzeugt die App-Icons (Dartscheibe aus der Seite) als PNG
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('http://localhost:8765/dart-turnier.html');await p.waitForTimeout(500);
for(const n of [180,192,512]){
  await p.setViewportSize({width:n,height:n});
  await p.evaluate(n=>{document.body.innerHTML='';document.body.style.cssText='margin:0;background:#000;overflow:hidden';
    const d=document.createElement('div');d.style.cssText=`width:${n}px;height:${n}px;display:grid;place-items:center;background:radial-gradient(circle,#1a1a1a,#000)`;
    const s=document.createElement('div');s.style.cssText=`width:${Math.round(n*.8)}px;height:${Math.round(n*.8)}px`;s.innerHTML=boardSVG();const sv=s.querySelector('svg');sv.style.cssText='width:100%;height:100%;animation:none';
    d.appendChild(s);document.body.appendChild(d)},n);
  await p.screenshot({path:`../icon-${n}.png`,clip:{x:0,y:0,width:n,height:n}});}
await b.close();console.log('icons ok')})();
