// Statistik-Archiv und grafische Ansicht
const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1366,height:900}});
await ctx.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await p.evaluate(()=>localStorage.clear());await p.reload();
await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));
await p.evaluate(()=>{const N=['Louis','Max','Anna','Tim','Lena'],mk=(a,w)=>{const d=45+Math.random()*12;return{t:Math.round(a*d/3),n:d/3,d:Math.round(d),m:Math.random()<.2?1:0,h:w?Math.round(40+Math.random()*80):0,l:w?Math.round(15+Math.random()*12):0,f:Math.round(a*3),fd:9,ca:w?4:5,ch:w?1:0,c4:2,c1:4}};
  const sk={Louis:62,Max:48,Anna:55,Tim:38,Lena:44};
  for(let t=0;t<3;t++){S.tid=1000+t;S.name='Turnier '+(t+1);S.phase='groups';for(let i=0;i<8;i++){const A=N[i%5],B=N[(i+t+1)%5];if(A===B)continue;const w=sk[A]+Math.random()*15>sk[B]+Math.random()*15;arcGame('g:'+i,[A,B],w?[3,1]:[1,3],[mk(sk[A]+Math.random()*10,w),mk(sk[B]+Math.random()*10,!w)])}
   const a=arcGet();a.t[S.tid]={ts:Date.now()-(3-t)*864e5,name:S.name,n:5,list:[{n:N[t],pl:1},{n:'Max',pl:2}]};arcPut(a)}
  arcGame('x',[ 'Louis','Dartbot 3'],[1,0],[mk(50,1),mk(30,0)]);});
ok('Archiv gespeichert (mit Bot-Spiel)',await p.evaluate(()=>Object.keys(arcGet().g).length===25&&Object.keys(arcGet().t).length===3),await p.evaluate(()=>Object.keys(arcGet().g).length));
await p.evaluate(()=>{OV={k:'set'};drawModal()});ok('Knopf in Einstellungen',await p.isVisible('[data-d="stats"]'));
await p.click('[data-d="stats"]');ok('Statistik offen',await p.isVisible('#statp'));
ok('Spieler-Tabelle',(await p.locator('#statp .stc:not(#saison) .stt tbody tr').count())===5);
await p.click('#statp [data-pl="Louis"]');await p.waitForTimeout(400);ok('Spieler-Verlauf',await p.isVisible('#statp path'));
if(process.argv[2]){const O=process.argv[2];await p.screenshot({path:O+'/statistik2.png'});await p.evaluate(()=>document.getElementById('statp').scrollTo(0,0));await p.screenshot({path:O+'/statistik.png'});await p.setViewportSize({width:390,height:844});await p.waitForTimeout(300);await p.screenshot({path:O+'/statistik-handy.png'});ok('Handy: nichts ragt heraus',await p.evaluate(()=>document.getElementById('statp').scrollWidth<=innerWidth));await p.setViewportSize({width:1366,height:900})}
await p.click('#statp [data-so="m"]');ok('Sortieren',await p.evaluate(()=>STF.so==='m'));
await p.selectOption('#statp [data-st="tr"]','1001');ok('Filter Turnier',(await p.textContent('#statp .evh p')).includes('8 Spiele'));
await p.evaluate(()=>d=0);await p.evaluate(()=>{document.getElementById('statp').scrollTo(0,0)});
await p.reload();ok('nach Neuladen noch da',await p.evaluate(()=>Object.keys(arcGet().g).length===25));
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close()})();
