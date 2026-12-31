// Trefferbilder: speichern, zurücknehmen, Archiv, Abgleich, Live-Board, Online-Spiel.   node tests/treffer.js
const pw=require('playwright'),path=require('path');
(async()=>{let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(!c&&x!==undefined?' '+JSON.stringify(x):''));if(!c)bad++};
const sl=ms=>new Promise(r=>setTimeout(r,ms)),b=await pw.chromium.launch(),errs=[],U='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');
try{
const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});
await c.route(/firebasedatabase/,r=>r.abort());const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U);
let f,Q=[],n=0;const run='box';
await p.evaluate(()=>{window.DONE=[];window.NETM=[];addEventListener('message',e=>{const d=e.data||{};if(d.dc==='done')DONE.push(d);if(d.dc==='view')window.VIEW=d.v;if(d.dc==='net')NETM.push(d)})});
const ready=async id=>{let f;for(let i=0;i<100;i++){const h=await p.$('#'+id);f=h&&await h.contentFrame();if(f&&await f.evaluate(()=>typeof adRun==='function'&&!!(G||F)).catch(()=>false))break;await sl(60)}await f.evaluate(()=>{callout=()=>{};document.getElementById('walk').hidden=true});return f};
const open=async(names,o,id='tf')=>{Q=[];await p.evaluate(([names,o,id,key])=>{const g=document.getElementById(id);if(g)g.remove();const f=document.createElement('iframe');f.id=id;f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#000';document.body.appendChild(f);window.CFG=Object.assign({names,start:501,legs:1,dout:true,first:0,key},o);f.srcdoc=dcDoc(window.CFG,names.join(' gegen '))},[names,o||{},id,'treffer-'+(++n)]);const r=await ready(id);if(id==='tf')f=r;return r};
const send=o=>p.evaluate(([q,run,o])=>document.getElementById('tf').contentWindow.postMessage({dc:'ad',m:Object.assign({t:'ad',run,v:2,ok:true,q},o),age:0},'*'),[Q,run,o||{}]).then(()=>sl(70));
const vis=(s,...d)=>{const v={s,d:d.map(x=>x.split('@')[0]),p:d.map(x=>x.split('@')[1]||''),e:0,a:0};Q=Q.filter(x=>x.s!==s).concat(v).slice(-4);return send()};
const zu=s=>{Q.find(x=>x.s===s).e=1;return send()};
const bild=i=>f.evaluate(i=>brRead(HB[i]).map(v=>(v.co?'!':'')+v.map(d=>d.f+(d.x==null?'':'@'+Math.round(d.x)+','+Math.round(d.y))).join(' ')).join(' | '),i);
const T=async(n,i,soll)=>{const t=await bild(i);ok(n,t===soll,t)};

console.log('\nKameras: Stellen merken und zurücknehmen');await open(['Anna','Ben']);await send();
await vis(1,'T20@1,103','S5@-30,120','S20@3,80');await T('drei Darts mit Stelle',0,'T20@1,103 S5@-30,120 S20@3,80');await zu(1);await vis(2,'S19@-40,-120');await T('laufende Aufnahme steht noch nicht drin',1,'');
ok('Handy bekommt die laufende Aufnahme',await p.evaluate(()=>VIEW.h&&VIEW.h[0]===1&&brRead(VIEW.h[1])[0][0].f==='S19'),await p.evaluate(()=>VIEW));
await vis(2,'S19@-40,-120','S3@0,-120','S3@4,-125');await T('Ben hat seine Aufnahme',1,'S19@-40,-120 S3@0,-120 S3@4,-125');
await f.click('#undo');await T('letzter Dart zurück: Aufnahme wieder offen',1,'');ok('zwei Darts stehen noch',await f.evaluate(()=>DB.map(x=>x.l).join())==='19,3');await f.evaluate(()=>addDart(mk(17,2)));await T('von Hand verbessert',1,'S19@-40,-120 S3@0,-120 D17');
await f.click('#undo');await f.click('#undo');await T('ganze Aufnahme von Anna zurück',0,'');await T('auch bei Ben leer',1,'');await f.evaluate(()=>{addDart(mk(20,3));addDart(mk(0,1));addDart(mk(25,2))});await T('von Hand getippt',0,'T20 M0 D25');
await f.evaluate(()=>submit(60));await T('Summe ohne Darts: nichts dazu',1,'');ok('Live-Treffer leer',await f.evaluate(()=>hbLast()===null));
await p.evaluate(()=>{document.getElementById('tf').srcdoc=dcDoc(window.CFG,'x')});await sl(300);f=await ready('tf');await T('nach dem Neuladen noch da',0,'T20 M0 D25');

console.log('\nStelle kommt später, Auschecken, Ergebnis');await open(['Anna','Ben']);await send();await vis(1,'T20');await vis(1,'T20@2,101');await vis(1,'T20@2,101','T20@-5,104');await vis(1,'T20@2,101','T20@-5,104','T20');await T('Feld sofort gezählt',0,'T20@2,101 T20@-5,104 T20');await vis(1,'T20@2,101','T20@-5,104','T20@6,100');await T('Stelle nachgetragen',0,'T20@2,101 T20@-5,104 T20@6,100');
await vis(1,'T20@2,101','T20@-5,104','T20@0,-50');await T('unpassende Stelle ändert nichts',0,'T20@2,101 T20@-5,104 T20@6,100');await zu(1);await vis(2,'S1@20,60','S1@20,61','S1@20,62');await zu(2);
await vis(3,'T20@0,103','T20@0,103','T20@0,103');await zu(3);await vis(4,'S1@20,60','S1@20,61','S1@20,62');await zu(4);await vis(5,'T20@0,103','T19@-31,-98','D12@-98,135');await sl(150);
await T('Auschecken ist markiert',0,'T20@2,101 T20@-5,104 T20@6,100 | T20@0,103 T20@0,103 T20@0,103 | !T20@0,103 T19@-31,-98 D12@-98,135');
const D=await p.evaluate(()=>DONE[DONE.length-1]);ok('Ergebnis enthält beide Trefferbilder',D.hb.length===2&&D.hb.every(x=>x.length>20)&&await p.evaluate(d=>hbGood(d.hb,['Anna','Ben']),D),D.hb);
await f.evaluate(()=>showSt());ok('Statistik zeigt zwei Boards',await f.evaluate(()=>document.querySelectorAll('#stv .brett').length)===2);ok('neun Punkte bei Anna',await f.evaluate(()=>document.querySelector('#stv .brett').querySelectorAll('g[transform]').length)===9);
await open(['Anna','Ben']);await f.evaluate(()=>{submit(60);submit(45)});ok('ohne Treffer: keine leeren Boards',await f.evaluate(()=>{showSt();return document.querySelectorAll('#stv .brett').length})===0);

console.log('\nÜberworfen zählt fürs Trefferbild');await open(['Anna','Ben'],{start:301});await f.evaluate(()=>{[[20,3],[20,3],[20,3]].forEach(x=>addDart(mk(...x)));submit(0);[[20,3],[20,3],[5,1]].forEach(x=>addDart(mk(...x)))});await T('beide Darts sind drin, der dritte zählt schon für Ben',0,'T20 T20 T20 | !T20 T20');ok('Punkte bleiben bei 121',await f.evaluate(()=>G.p[0].rem===121&&G.p[0].last==='Bust'&&DB.length===1),await f.evaluate(()=>[G.p[0].rem,G.p[0].last]));

console.log('\nSpaßmodi');await open(['Anna','Ben'],{gm:'atc'});await send();await vis(1,'S1@24,130','S18@60,110','S2@80,-110');await T('Kamera: alle drei',0,'S1@24,130 S18@60,110 S2@80,-110');await zu(1);await f.evaluate(()=>{fdart(1,1);fdart(0,1);fdart(2,1);frender()});await T('von Hand: „Daneben“ heißt nur nicht getroffen',1,'S1 S2');
await f.click('#fundo');await T('letzter Dart zurück',1,'S1');await f.evaluate(()=>{fdart(0,1);frender()});await f.evaluate(()=>{fdart(0,1);frender()});ok('neue Aufnahme ohne Treffer: Live-Board leer',await f.evaluate(()=>hbLast()===null));await f.evaluate(()=>{fdart(3,1);frender()});await T('neue Aufnahme bei Anna',0,'S1@24,130 S18@60,110 S2@80,-110 | S3');

const pds=async i=>{await p.waitForTimeout(350);return f.evaluate(i=>{const e=document.querySelector('#sp'+i+' .pds');return [...e.children].map(x=>x.textContent).join()+(e.classList.contains('alt')?',alt':'')},i)};console.log('\nGroße Anzeige');await open(['Anna','Ben'],{kio:1});await send();ok('leeres Board steht da',!!(await f.$('.sbm #lb .brett')));await vis(1,'T20@1,103','T20@4,100');ok('zwei Darts auf dem Board',await f.evaluate(()=>document.querySelectorAll('#lb g[transform]').length)===2);ok('Darts stehen unter dem Namen',await pds(0)==='T20,T20,3,120',await pds(0));ok('unten steht nur, wer dran ist',await f.evaluate(()=>getComputedStyle(document.getElementById('dtxt')).display)==='none');
await vis(1,'T20@1,103','T20@4,100','S5@-20,110');ok('bleibt nach dem dritten Dart stehen','T20,T20,5,125,alt'===await pds(0)&&await f.evaluate(()=>document.querySelectorAll('#lb g[transform]').length)===3);await zu(1);await vis(2,'S1@20,60');ok('dann Ben',await pds(1)==='1,2,3,1',await pds(1));ok('Annas Darts bleiben abgedunkelt',await pds(0)==='T20,T20,5,125,alt'&&await f.evaluate(()=>getComputedStyle(document.querySelector('#sp0 .pds')).opacity<.6),await pds(0));
await vis(2,'S1@20,60','S1@20,61','S1@20,62');await zu(2);ok('Anna ist wieder dran: ihre Darts sind weg, Bens stehen dunkel',await pds(0)==='1,2,3,'&&await pds(1)==='1,1,1,3,alt',await pds(0)+' / '+await pds(1));
for(const [nm,N,da] of [['einer',['Anna'],1],['drei',['A','B','C'],1],['vier',['A','B','C','D'],0]]){await open(N,{kio:1});ok(nm+': '+(da?'Board daneben':'kein Platz, kein Board'),!!(await f.$('#players>#lb'))===!!da)}
await open(['Anna','Ben'],{kio:1,gm:'atc'});ok('Ziel ist hell',await f.evaluate(()=>[...document.querySelectorAll('#lb path')].filter(x=>x.getAttribute('fill')==='#ece6d8').length)===4,await f.evaluate(()=>[...document.querySelectorAll('#lb path')].filter(x=>x.getAttribute('fill')==='#ece6d8').length));
await open(['Anna','Ben'],{});ok('iPad: Zifferntasten statt Board',!(await f.$('#lb')));

console.log('\nOnline: Trefferbild vom Gegner');const N0=await open(['Anna','Ben'],{net:{room:'1234',me:0}}),N1=await open(['Anna','Ben'],{net:{room:'1234',me:1}},'t2');f=N0;
const weiter=async(von,id,by)=>{await sl(80);const m=await p.evaluate(()=>NETM.filter(x=>x.s).pop());await p.evaluate(([id,m,by])=>document.getElementById(id).contentWindow.postMessage({dc:'net',q:m.q,by,s:m.s},'*'),[id,m,by]);await sl(80);return m};
await N0.evaluate(()=>{const w=(k,q)=>{const d=adDart(k);d.q=brTok(k,q);addDart(d)};w('T20',[0,103]);w('S5',[-20,110])});let m=await weiter(N0,'t2',0);ok('laufende Aufnahme kommt an',await N1.evaluate(()=>{const L=hbLast();return L&&L.i===0&&brRead(L.t)[0].length===2&&brRead(L.t)[0][1].x===-20}),m.s.slice(-160));
await N0.evaluate(()=>{const d=adDart('S1');d.q=brTok('S1',[20,60]);addDart(d)});await weiter(N0,'t2',0);ok('fertige Aufnahme kommt an',await N1.evaluate(()=>brRead(HB[0])[0].map(d=>d.f).join())==='T20,S5,S1');
await N1.evaluate(()=>{addDart(mk(20,1));addDart(mk(20,1));addDart(mk(20,1))});await weiter(N1,'tf',1);ok('und zurück',await N0.evaluate(()=>HB[1]+'/'+brRead(HB[0])[0].length)==='~S20~S20~S20/3',await N0.evaluate(()=>HB));
await N0.evaluate(()=>netGet({q:NQ+1,by:1,s:JSON.stringify({g:netG(),d:['T20'],t:'<b>',h:'<img src=x>',w:1})}));ok('Unsinn vom anderen Gerät wird nicht übernommen',await N0.evaluate(()=>HB[1]==='~S20~S20~S20'&&DB[0].q==='~T20'),await N0.evaluate(()=>[HB,DB]));await p.evaluate(()=>document.getElementById('t2').remove());

console.log('\nArchiv, Statistik, Abgleich');await p.evaluate(()=>{document.getElementById('tf').remove();openSport('dart')});
const R=await p.evaluate(D=>{const o={},k=String(Date.now());S.sgs[k]={names:['Anna','Ben'],start:501,dout:true,legs:1,sets:1,gm:'x01',done:false};gameStats('s:'+k,['Anna','Ben'],D);LS=D.ls;LD=D;finishSingle(k,1,0);
  const a=arcGet();o.arc=a.g[S.tid+'|s:'+k];o.single=singleStat(k).hb;o.sgs=!('hb' in S.sgs[k]);
  gameStats('s:x1',['Anna','Ben'],Object.assign({},D,{hb:['<img src=x onerror=alert(1)>','']}));o.bad='hb' in arcGet().g[S.tid+'|s:x1'];gameStats('s:x2',['Anna','Ben'],Object.assign({},D,{hb:undefined}));o.alt='hb' in arcGet().g[S.tid+'|s:x2'];gameStats('s:x3',['Anna','Ben'],Object.assign({},D,{hb:['','']}));o.leer='hb' in arcGet().g[S.tid+'|s:x3'];return o},D);
ok('im Archiv',R.arc&&R.arc.hb.join()===D.hb.join(),R.arc);ok('Einzelspiel findet es, ohne es doppelt zu speichern',R.single&&R.single.join()===D.hb.join()&&R.sgs);ok('Unsinn, alte und leere Meldungen: kein Trefferbild',!R.bad&&!R.alt&&!R.leer,R);
await p.evaluate(()=>{const g=Object.values(arcGet().g).find(x=>x.hb);showMatch(g)});ok('Spielübersicht mit zwei Boards',await p.evaluate(()=>document.querySelectorAll('#mstat .brett').length)===2);await p.click('#mstat [data-x="1"]');
await p.evaluate(()=>{const g=Object.values(arcGet().g).find(x=>!x.hb);showMatch(g)});ok('altes Spiel ohne Board',await p.evaluate(()=>document.querySelectorAll('#mstat .brett').length)===0);await p.click('#mstat [data-x="1"]');
await p.evaluate(()=>{STF.pl='anna';showStats()});ok('Spielerstatistik mit Board',await p.evaluate(()=>document.querySelectorAll('#statp .brett g[transform]').length)===9);await p.click('#statp [data-hb="ha:f"]');ok('Umschalten auf Felder',await p.evaluate(()=>document.querySelectorAll('#statp .brett g[transform]').length)===0);await p.click('#statp [data-s=x]');
const Y=await p.evaluate(()=>{const o={},mk=(ts,n)=>({ts,tid:0,tn:'T',fr:1,p:['Anna','Ben'],ls:[1,0],st:[{},{}],hb:['~T20'.repeat(n),'']}),g={};for(let i=0;i<900;i++)g['1|s:'+(1e12+i)]=mk(1e12+i,150);
  const A=JSON.parse(JSON.stringify(g)),t0=performance.now();arcSlim(A);o.ms=Math.round(performance.now()-t0);const mit=Object.entries(A).filter(([,v])=>v.hb).map(([k])=>+k.slice(4));o.n=mit.length;o.neu=Math.min(...mit)===1e12+900-mit.length;o.alle=Object.keys(A).length;
  // Gerät 1 hat schon gekürzt, Gerät 2 noch alles: beide kommen zum selben Stand, danach ändert sich nichts mehr
  const L=x=>({n:{},r:[],c:[0,0],g:{},a:{g:JSON.parse(JSON.stringify(x)),t:{}}}),r1=syMerge(L(A),L(g)),r2=syMerge(L(g),L(A)),r3=syMerge(r1,r2);o.gleich=syStr(r1)===syStr(r2)&&syStr(r3)===syStr(r1);
  const B={'1|s:5':mk(5,3)},C=JSON.parse(JSON.stringify(B));delete C['1|s:5'].hb;const m=syMerge(L(C),L(B));o.hat=!!m.a.g['1|s:5'].hb;return o});
ok('nur die neuesten Trefferbilder bleiben, alle Spiele bleiben',Y.n>500&&Y.n<900&&Y.neu&&Y.alle===900,Y);ok('Abgleich kommt zur Ruhe',Y.gleich);ok('fehlendes Trefferbild kommt vom anderen Gerät',Y.hat);console.log('    '+Y.n+' von 900 Spielen mit Trefferbild, '+Y.ms+' ms');
const H=await p.evaluate(()=>{const v=[0,brTok('T20',[1,103])+brTok('S5',[-20,110])];return [rcHit(['<b>Anna</b>','Ben'],v),rcHit(['Anna'],[0,'<b>']),rcHit(['Anna'],[3,v[1]]),rcHit(['Anna'],undefined),rcHit(['Anna'],[0,'~T20'])]});ok('Handy: Board nur mit echten Stellen, Namen sicher',H[0].includes('&lt;b&gt;Anna')&&H[0].includes('<svg')&&H.slice(1).every(x=>x===''),H.map(x=>x.length));
ok('keine Fehler im Browser',!errs.length,errs);
}finally{await b.close()}
console.log(bad?'FEHLER '+bad:'Alles OK');process.exit(bad?1:0)})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
