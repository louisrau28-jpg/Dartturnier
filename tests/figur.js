// Figuren: Zeichnungen, Vorgabe nach dem Namen, Aussuchen, Umbenennen, zweites Gerät, Dartbots als Luigis Crew, Online-Profile, alte Daten.   node tests/figur.js [Ordner für Bilder]
const pw=require('playwright'),path=require('path'),fs=require('fs');
(async()=>{let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(!c&&x!==undefined?' '+JSON.stringify(x):''));if(!c)bad++};
const OUT=process.argv[2],b=await pw.chromium.launch(),errs=[],U='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');
const open=async(w,h,o)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:w<900});await c.addInitScript(([ls])=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172');if(!sessionStorage.da){sessionStorage.da=1;for(const k in ls)localStorage.setItem(k,ls[k])}}catch(e){}},[(o&&o.ls)||{}]);
  const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>{p.msg=d.message();d.accept()});await p.route(/firebasedatabase/,r=>r.fulfill({status:200,contentType:'application/json',body:'null'}));await p.goto((o&&o.u)||U);await p.waitForTimeout(250);return p};
const shot=async(p,n)=>{if(OUT){fs.mkdirSync(OUT,{recursive:true});await p.waitForTimeout(250);await p.screenshot({path:OUT+'/'+n+'.png'})}};
try{
const p=await open(390,844);
console.log('\nZeichnungen');
const z=await p.evaluate(()=>FGALL.map(k=>{const d=new DOMParser().parseFromString(figSVG(k).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),'image/svg+xml'),r=new XMLSerializer().serializeToString(d);return {k,n:FGF[k][0],e:!!d.querySelector('parsererror')||/NaN|undefined/.test(r),i:FGF[k][1]}}));
ok(z.length+' Figuren ohne Fehler',z.length>=44&&!z.some(x=>x.e),z.filter(x=>x.e).map(x=>x.k));ok('jede hat einen eigenen Namen und ein eigenes Bild',new Set(z.map(x=>x.n)).size===z.length&&new Set(z.map(x=>x.i||x.k)).size===z.length);
ok('10 Dartbots und sie stehen beim Aussuchen vorn',await p.evaluate(()=>FGCREW.length===10&&FGSPR.length===10&&FGPL.slice(0,10).join()===FGCREW.join()&&FGCREW[9]==='luigi'));

console.log('\nVorgabe nach dem Namen');
await p.evaluate(()=>{openSport('dart');toTab('play')});await p.fill('#sname','Anna, Ben, Cleo, David, Emil, Frieda, Gustav, Hanna');await p.click('#sadd');
const F=()=>p.evaluate(()=>S.players.map(figOf));const v1=await F();
ok('8 Spieler, 8 verschiedene Figuren',new Set(v1).size===8,v1);ok('ohne Auswahl nur neutrale Figuren',await p.evaluate(v=>v.every(k=>FGSTD.includes(k)),v1),v1);
await p.reload();await p.waitForTimeout(250);ok('nach dem Neuladen dieselben',(await F()).join()===v1.join(),await F());
ok('Groß und klein ist derselbe Spieler',await p.evaluate(()=>figOf('ANNA')===figOf('anna')));
ok('100 Spieler gehen auch',await p.evaluate(()=>{const e={...S.emo},r=Array.from({length:100},(_,i)=>figOf('Gast '+i));S.emo=e;return r.every(figOk)}));

console.log('\nAussuchen');
await p.evaluate(()=>{openSport('dart');toTab('play')});await p.click('#figb');await shot(p,'g1-spieler');await p.click('.figp [data-i="1"]');await shot(p,'g2-figuren');
ok('44 Figuren zur Auswahl',await p.locator('.figg button').count()===44);ok('die jetzige ist markiert',await p.locator('.figg [aria-pressed="true"]').count()===1);
await p.click('.figg [data-v="pirat"]');ok('zurück in der Liste mit neuer Figur',await p.locator('.figp [data-i="1"] .fig[aria-label="Piratin"]').count()===1);await p.click('[data-d="ovclose"]');
ok('steht in der Auswahl',await p.locator('#spick .fig[aria-label="Piratin"]').count()===1);await p.evaluate(()=>{S.sel=[];save();render()});await p.check('[data-sp="0"]');await p.check('[data-sp="1"]');ok('Spieler lassen sich über die Figur anhaken',await p.evaluate(()=>S.sel.length===2));await shot(p,'g3-auswahl');
await p.evaluate(()=>figPick('Ben','<img>'));ok('ungültige Figur wird abgelehnt',await p.evaluate(()=>figOf('Ben')==='pirat'));
await p.evaluate(()=>{renamePlayer('Ben','Benni')});ok('Umbenennen nimmt die Figur mit',await p.evaluate(()=>S.players[1]==='Benni'&&figOf('Benni')==='pirat'),await p.evaluate(()=>[S.players[1],figOf('Benni')]));
await p.evaluate(()=>{renamePlayer('Benni','BENNI')});ok('nur groß und klein geändert: Figur bleibt',await p.evaluate(()=>figOf('Benni')==='pirat'));

console.log('\nIm Spiel');
const spiel=(names,cfg)=>p.evaluate(([names,cfg])=>{const g=document.getElementById('tf');if(g)g.remove();const f=document.createElement('iframe');f.id='tf';f.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9999;background:#000';document.body.appendChild(f);f.srcdoc=dcDoc({names,start:501,legs:2,dout:true,first:0,key:'fig-'+Math.random(),...emoCfg(names,{}),...cfg},'x')},[names,cfg||{}]);
const im=async()=>{for(let i=0;i<100;i++){const h=await p.$('#tf'),f=h&&await h.contentFrame();if(f&&await f.evaluate(()=>typeof figI==='function'&&!!(G||F)).catch(()=>false))return f;await p.waitForTimeout(60)}};
await spiel(['BENNI','Anna','Dartbot 3']);let f=await im();const t=await f.innerHTML('#players');
ok('Tafel zeigt die ausgesuchte Figur',t.includes('aria-label="Piratin"'));ok('Dartbot 3 heißt Gina und hat ihr Gesicht',t.includes('aria-label="Gina"')&&!/Dartbot/.test(await f.innerText('#players')),await f.innerText('#players'));
ok('gespeichert wird weiter „Dartbot 3“',await f.evaluate(()=>G.p[2].name==='Dartbot 3'));
await spiel(['Anna','Ben','Cleo','David','Emil','Frieda','Gustav','Hanna']);f=await im();ok('8 Spieler: keine Figur doppelt',await f.evaluate(()=>(figI(0),new Set(FGC.v).size===8)),await f.evaluate(()=>FGC.v));
await p.evaluate(()=>{const f=document.getElementById('tf');f.srcdoc=dcDoc({names:['Anna','Ben'],start:501,legs:2,dout:true,first:0,key:'alt-1',emo:['🦊','']},'x')});await p.waitForTimeout(300);f=await im();ok('Start von einer älteren Seite mit Emoji: Figur nach dem Namen',await f.evaluate(()=>(figI(0),FGC.v.length===2&&FGC.v.every(figOk))),await f.evaluate(()=>FGC.v));
await p.evaluate(()=>document.getElementById('tf').remove());

console.log('\nLuigis Crew');
await p.evaluate(()=>{S.sel=[0];S.sf.bot=0;save();render()});ok('alle zehn zu sehen',await p.locator('.crew button').count()===10);
await p.click('.crew [data-v="10"]');ok('Luigi gewählt',await p.evaluate(()=>S.sf.bot===10)&&/Luigi, Stufe 10/.test(await p.textContent('.crew p')),await p.textContent('.crew p'));ok('ein Spieler reicht dann',!(await p.isDisabled('#sgo')));await p.locator('.crew').scrollIntoViewIfNeeded();await shot(p,'g4-crew');
await p.click('.crew [data-v="10"]');ok('noch einmal antippen: wieder ohne',await p.evaluate(()=>!S.sf.bot)&&await p.isDisabled('#sgo'));
ok('Name „Dartbot 3“ bleibt gesperrt',await p.evaluate(()=>{const n=S.players.length;$('sname').value='Dartbot 3';$('sadd').click();return S.players.length===n})&&/reserviert/.test(p.msg||''),p.msg);

console.log('\nZweites Gerät');
const lies=x=>x.evaluate(()=>{const M=syLoad();syTrack(M);sySave(M);return JSON.parse(syStr(syMerge(syMine(M),{})))}),nimm=(x,R)=>x.evaluate(R=>{const M=syLoad();syTrack(M);const Z=syMerge(syMine(M),R),c=syApply(Z,M);sySave(M);return [c,syStr(Z)]},R);
await p.evaluate(()=>figPick('BENNI','pirat'));const M=await lies(p),q=await open(1180,820);await q.evaluate(()=>openSport('dart'));await nimm(q,M);
ok('Figur kommt an',await q.evaluate(()=>figOf('Benni')==='pirat'),await q.evaluate(()=>S.emo));ok('auch die nicht ausgesuchten sind überall gleich',(await F()).join()===(await q.evaluate(()=>S.players.map(figOf))).join(),[await F(),await q.evaluate(()=>S.players.map(figOf))]);
ok('Namen bleiben sauber',await q.evaluate(()=>!S.players.some(n=>/^fig,/i.test(n))&&S.players.length===8),await q.evaluate(()=>S.players));
await q.waitForTimeout(20);await q.evaluate(()=>figPick('Benni','ritter'));const M2=await lies(q);await nimm(p,M2);ok('die neuere Wahl gewinnt',await p.evaluate(()=>figOf('Benni')==='ritter'),await p.evaluate(()=>S.emo));
await nimm(q,M);ok('ein alter Stand überschreibt sie nicht',await q.evaluate(()=>figOf('Benni')==='ritter'));
const E1=await nimm(p,await lies(q)),E2=await nimm(q,await lies(p));ok('danach ist Ruhe, beide haben denselben Stand',E1[0]===false&&E2[0]===false&&E1[1]===E2[1],[E1[0],E2[0]]);

console.log('\nOnline-Profile und alte Daten');
const alt={'cvjm-dart-online':JSON.stringify({id:'abcdef1234',n:'Triple-Tom',e:'🦊',c:'#cf1f2c',g:4,w:3,t:900,d:60})};
const PRKEY=await p.evaluate(()=>PRK);const r=await open(390,844,{ls:{[PRKEY]:alt['cvjm-dart-online']}});await r.evaluate(()=>{openSport('dart');toTab('online')});
ok('altes Profil mit Emoji: aus 🦊 wird der Fuchs',await r.evaluate(()=>PR.e==='fuchs'&&PR.n==='Triple-Tom'&&PR.g===4),await r.evaluate(()=>PR));
ok('anderes Gerät mit altem Emoji',await r.evaluate(()=>onFig('🦉','X')==='eule'&&figOk(onFig('🦄','X'))&&figOk(onFig(undefined,'X'))&&figOk(onFig('toString','X'))&&figOk(onFig('__proto__','X'))));
await r.click('[data-d="prof"]');await r.click('[data-d="emo"][data-v="wiki"]');await shot(r,'g5-profil');await r.click('[data-d="profok"]');ok('Figur im Profil geändert',await r.evaluate(()=>PR.e==='wiki'&&JSON.parse(localStorage.getItem(PRK)).e==='wiki'));
const s=await open(390,844,{ls:await p.evaluate(()=>{const o={};for(const k of Object.keys(localStorage)){let v=localStorage.getItem(k);try{const d=JSON.parse(v);if(d&&d.players&&d.sel){d.emo={anna:'🦊',ben:'constructor'};delete d.emt;v=JSON.stringify(d)}}catch(e){}o[k]=v}return o})});
await s.evaluate(()=>{openSport('dart');toTab('play')});ok('früher automatisch vergebene Tiere werden zu neuen Figuren, ausgesuchte bleiben',await s.evaluate(()=>{const x=JSON.stringify([S.emo,S.emt]);S.emo={anna:'fuchs',ben:'fuchs'};S.emt={ben:5};const r=FGCREW.includes(figOf('Anna'))&&figOf('Ben')==='fuchs'&&figOf('Anna')===figOf('Anna');[S.emo,S.emt]=JSON.parse(x);return r}));ok('alter Spielstand mit Emoji lädt',await s.evaluate(()=>S.players.length===8&&S.players.every(n=>figOk(figOf(n)))&&$('spick').querySelectorAll('.fig').length===8),await s.evaluate(()=>S.emo));

console.log('\nName der App');
const L=await b.newPage();await L.route(/firebasedatabase/,x=>x.abort());await L.goto(U);await L.waitForTimeout(300);const nm=/NAME = '([^']+)'/.exec(fs.readFileSync(path.join(__dirname,'../build.py'),'utf8'))[1];
ok('Anmeldung und Titel heißen '+nm,(await L.textContent('#pwgate h1'))===nm&&(await L.title()).startsWith(nm),[await L.textContent('#pwgate h1'),await L.title()]);ok('Kopfzeile',await p.evaluate(()=>{toTab('home');return $('tname').textContent})===nm);
ok('Turniername steht nur im Turnier',await p.evaluate(()=>{S.name='Sommerturnier';toTab('tour');const a=$('tname').textContent,t=document.title;toTab('play');return [a,t,$('tname').textContent].join('|')})===`Sommerturnier|Sommerturnier · ${nm}|${nm}`);
for(const m of ['manifest.webmanifest','manifest-handy.webmanifest'])ok(m,JSON.parse(fs.readFileSync(path.join(__dirname,'..',m),'utf8')).short_name===nm);
ok('keine Fehler im Browser',!errs.length,errs);
}finally{await b.close()}
console.log(bad?'FEHLER '+bad:'Alles OK');process.exit(bad?1:0)})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
