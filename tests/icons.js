// Zeichnet die App-Symbole neu: Luigi vor der Scheibe, beides aus der fertigen Seite.   node tests/icons.js
const {chromium}=require('playwright'),path=require('path');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.route(/firebasedatabase/,r=>r.abort());
await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await p.waitForTimeout(400);
const html=await p.evaluate(()=>{const g=s=>s.replace('<svg','<svg width="100%" height="100%"');
  return `<style>html,body{margin:0;height:100%}${[...document.querySelectorAll("style")].find(s=>s.textContent.startsWith(".fn{")).textContent}</style><div style="position:relative;width:100%;height:100%;overflow:hidden;background:#0e0e0d"><div style="position:absolute;left:-10%;top:-16%;width:120%;height:120%">${g(boardSVG())}</div><div style="position:absolute;left:8%;bottom:-4%;width:84%;height:84%">${g(figCut('luigi'))}</div></div>`});
for(const n of [180,192,512]){const z=await b.newPage({viewport:{width:n,height:n}});await z.setContent(html);await z.screenshot({path:path.join(__dirname,`../icon-${n}.png`)});await z.close()}
await b.close();console.log('icons ok')})();
