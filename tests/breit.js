// Prüft, dass keine Ansicht am Handy seitlich übersteht
const pw=require('playwright'),path=require('path');
(async()=>{const b=await pw.chromium.launch(),U='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');let bad=0;
for(const w of [360,390,768,1024,1180,1440]){const c=await b.newContext({viewport:{width:w,height:844}});await c.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});await c.route('**firebasedatabase**',r=>r.abort());
 const p=await c.newPage();p.on('pageerror',e=>{bad++;console.log('FEHLER',e.message)});await p.goto(U);
 const chk=async n=>{await p.waitForTimeout(150);const r=await p.evaluate(()=>{const W=innerWidth,o=[];if(document.documentElement.scrollWidth>W+1)document.querySelectorAll('header *,main *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&r.right>W+1&&!e.closest('svg'))o.push((e.id?'#'+e.id:e.tagName+'.'+e.className)+' '+Math.round(r.right))});return [document.documentElement.scrollWidth-W,o.slice(0,6)]});if(r[0]>1){bad++;console.log('  ✗ '+w+' '+n+' +'+r[0]+' '+r[1].join(' | '))}};
 await chk('hub');await p.click('[data-sp=dart]');await p.evaluate(()=>{S.players=['Anna','Ben','Carla','David','Emil','Finn','Louis1893','Maximilian von und zu'];SES['0417']={st:'idle',mi:null,name:'Scheibe 1',seen:Date.now(),fix:true,ad:Date.now()};save();render()});
 for(const t of ['home','play','online','tour','stat']){await p.evaluate(t=>{const s=document.getElementById('statp');if(s)s.remove();toTab(t)},t);await chk(t)}
 await p.evaluate(()=>{const s=document.getElementById('statp');if(s)s.remove();toTab('tour');startGroups();pending().slice(0,20).forEach((x,i)=>setRes(x.isG,x.key,2,i%2))});await chk('gruppen');
 // andere Sportart: gleiche Prüfung, Einstellungen-Knopf nicht leer, Fenster gut lesbar
 await p.evaluate(()=>{openSport('fussball');S.players=['Blau','Rot','Gelb','Weiß','Grün','Lila'];S.name='Hallencup';save();render()});await chk('fussball');
 const f=await p.evaluate(()=>{const v=e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8},b=document.getElementById('setb');OV={k:'set'};drawModal();const c=document.getElementById('ovlc'),lum=s=>{const m=s.match(/[\d.]+/g).map(Number);return (m[0]*.3+m[1]*.59+m[2]*.11)/255},g=getComputedStyle(c),r={knopf:[...b.children].some(v),titel:document.getElementById('plab').textContent,kontrast:Math.abs(lum(g.color)-lum(g.backgroundColor))};OV=null;drawModal();return r});
 if(!f.knopf||f.titel!=='Spieler'||f.kontrast<.5){bad++;console.log('  ✗ '+w+' fussball',JSON.stringify(f))}
 await p.evaluate(()=>{startGroups();S.groups.forEach((g,gi)=>fixes(gi).forEach(([i,j])=>setRes(true,gi+':'+i+':'+j,2,1)));render()});await chk('fussball gruppen');await c.close()}
console.log(bad?'FEHLER '+bad:'Alles OK');await b.close();process.exit(bad?1:0)})();
