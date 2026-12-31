// Gleicher Name = ein Spieler: Turnier, Training, Dartbot, Spaßmodus und Handeinträge zählen zusammen
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1180,height:900}});
await ctx.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});await ctx.route(/firebase/,r=>r.abort());
let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x!=null?' '+x:''));if(!c)bad++};const errs=[];
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/'));await p.evaluate(()=>localStorage.clear());await p.reload();
await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));
const row=n=>p.evaluate(n=>{const {P,G}=arcStats(arcAll()),x=P[nkey(n)];return x?[G.length,x.n,x.sp,x.tr,x.w,Math.round(x.avg*10)/10].join(' '):''},n);
await p.evaluate(()=>{const st=(t,d)=>({t,n:d/3,d});
  S.tid=1;S.players=['Louis1893','Max'];gameStats('s:100',['Louis1893','Max'],{ls:[2,0],st:[st(600,30),st(300,30)]});
  S.tid=2;gameStats('s:200',['louis1893 ','Dartbot 3'],{ls:[0,1],st:[st(300,30),st(501,27)]});
  S.tid=3;gameStats('s:300',['LOUIS1893','Max'],{ls:[1,0],gm:'atc',fs:[{d:30,h:20,s:0},{d:30,h:5,s:0}]});
  S.sgs={400:{names:['Louis1893','Max'],gm:'cricket',done:true,ls:[1,0],fs:[{d:9,h:9,s:0},{d:9,h:1,s:0}]}}; // älteres Spaßspiel, nur in der Liste
  S.tid=4;S.name='Cup';S.mode='groups';S.players=['Louis1893','Max','Anna'];S.phase='groups';S.groups=[['Louis1893','Max','Anna']];S.gres={};
  gameStats('g:0:0:1',['Louis1893','Max'],{a:2,b:0,st:[st(900,30),st(300,30)]});S.gres['0:0:1']={a:2,b:0};S.manual=true;save();render()});
ok('Turnier, Training, Bot und Spaßmodi zusammen',await row('Louis1893')==='5 Louis1893 5 4 4 60',await row('Louis1893'));
const put=async(s,v)=>{await p.evaluate(([s,v])=>{const e=document.querySelector(`input.leg[data-key="0:0:2"][data-s="${s}"]`);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[s,v]);await p.waitForTimeout(60)};
await put('a','2');ok('halber Eintrag zählt nicht',(await row('Louis1893')).startsWith('5 '));
await put('b','1');ok('Handeintrag zählt als Spiel und Sieg, Average bleibt',await row('Louis1893')==='6 Louis1893 6 4 5 60',await row('Louis1893'));
await put('b','3');ok('Korrektur zählt nicht doppelt',await row('Louis1893')==='6 Louis1893 6 4 4 60',await row('Louis1893'));
await put('b','');ok('gelöschter Eintrag zählt nicht mehr',(await row('Louis1893')).startsWith('5 '));await put('b','1');
await p.evaluate(()=>{const n=Object.keys(arcGet().g).length;S.simu=1;arcHand('g:0:1:2',true,'0:1:2',{a:2,b:0});S.simu=0;window._n=Object.keys(arcGet().g).length-n});ok('Testlauf zählt nicht',await p.evaluate(()=>_n===0));
await p.evaluate(()=>showStats());ok('eine Zeile für Louis1893',await p.locator('#statp .stc:not(#saison) .stt tbody tr',{hasText:/louis1893/i}).count()===1);
await p.locator('#statp [data-pl]',{hasText:/louis1893/i}).click();const t=(await p.textContent('#stpl')).replace(/\s+/g,' ');ok('Aufteilung',/6Spiele2davon Turnier4davon Training5Siege/.test(t));
ok('Alle 6 Spiele in der Liste',await p.locator('#statp .mslist .am').count()===6);ok('Handeintrag ohne Statistik-Knopf',await p.locator('#statp .mslist [data-ms]').count()===5);
if(OUT)await p.screenshot({path:OUT+'/name.png'});
for(let i=0;i<5;i++){await p.locator('#statp .mslist [data-ms]').nth(i).click();await p.click('#mstat [data-x="1"]')}
await p.evaluate(()=>document.getElementById('statp').remove());await p.evaluate(()=>{window._r=renamePlayer('Louis1893','Louis')});ok('Umbenennen nimmt alle Schreibweisen mit',await row('Louis')==='6 Louis 6 4 5 60'&&await row('Louis1893')==='',await row('Louis'));
ok('keine Fehler',!errs.length,errs.join('|'));console.log(bad?'FEHLER':'Alles OK');await b.close();process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
