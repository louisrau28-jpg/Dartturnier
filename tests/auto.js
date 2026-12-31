// Automatische Erkennung: nachgebautes OpenDarts -> box.py -> Firebase -> Scheibe -> Dartcounter
const pw=require('playwright'),http=require('http'),crypto=require('crypto'),path=require('path'),fs=require('fs'),os=require('os'),cp=require('child_process');
(async()=>{let bad=0;const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(!c&&x!==undefined?' '+JSON.stringify(x):''));if(!c)bad++};
// Nachbau von OpenDarts: Schnappschüsse über /api/live, fertige Aufnahmen über /api/live/recent
let st={running:true,status:'throw',hold:null,visit:'visit_1',n_darts:0,darts:[]},vn=1,down=false;const recent=[],socks=new Set();
const mkT=s=>({label:s==='0'?'MISS':s==='DB'?'BULL':s==='SB'?'25':s==='?'?'failed to score':s,sector:0,ring:'',value:0});
const frame=o=>{const d=Buffer.from(JSON.stringify(o)),h=d.length<126?Buffer.from([0x81,d.length]):Buffer.from([0x81,126,d.length>>8,d.length&255]);return Buffer.concat([h,d])};
const push=ev=>{const m=frame(Object.assign({type:'state',event:ev,at:''},st));socks.forEach(s=>{s.write(m.subarray(0,7));s.write(m.subarray(7))})};
const srv=http.createServer((q,r)=>{r.setHeader('Content-Type','application/json');r.end(JSON.stringify({visits:recent}))});
srv.on('upgrade',(q,s)=>{s.on('error',()=>{});s.on('close',()=>socks.delete(s));if(down||q.url!=='/api/live'){s.destroy();return}
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(q.headers['sec-websocket-key']+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
  socks.add(s);s.write(frame(Object.assign({type:'state',event:'hello'},st)));s.write(Buffer.from([0x89,0]))});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const thr=(...d)=>{st.darts=d.map(mkT);st.n_darts=d.length;push('throw_detected')};
const close=(ev,reason)=>{if(st.darts.length)recent.push({visit:st.visit,n_darts:st.n_darts,darts:st.darts,reason});st.visit='visit_'+(++vn);st.darts=[];st.n_darts=0;st.status='throw';push(ev)};
const pull=async()=>{st.status='takeout';push('takeout_started');await sl(450);close('visit_complete','takeout');await sl(450)};
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'box-'));fs.copyFileSync(process.env.BOX||path.join(__dirname,'../scheibenbox/box.py'),path.join(dir,'box.py'));
const b=await pw.chromium.launch();let box;
try{
const ctx=await b.newContext({viewport:{width:1180,height:820}});await ctx.addInitScript(()=>{try{sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')}catch(e){}});
const U='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');const errs=[];
const h=await ctx.newPage();h.on('pageerror',e=>errs.push(e.message));await h.goto(U);await h.locator('[data-sp=dart]').first().click(); await h.evaluate(() => toTab('tour'));
const code=await h.evaluate(()=>newBoard());await sl(1500);
const c2=await b.newContext({viewport:{width:1180,height:820}});const p=await c2.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(U+'#board='+code);
await h.waitForFunction(c=>alive(SES[c]),code,{timeout:20000});await h.evaluate(c=>rput(c,'hb_h',{t:'hb'}),code);
const start=(id,o)=>h.evaluate(([c,id,o])=>rput(c,'start',{t:'start',id,tid:1,p:['Anna','Ben'],cfg:Object.assign({names:['Anna','Ben'],start:501,legs:2,dout:true,key:'auto-'+id+c},o)}),[code,id,o||{}]);
const port=8100+Math.random()*800|0;
box=cp.spawn('python',[path.join(dir,'box.py'),'--board','http://127.0.0.1:'+srv.address().port,'--port',''+port],{stdio:['ignore','inherit','inherit']});
let up=false;for(let i=0;i<50&&!up;i++){try{up=(await fetch('http://127.0.0.1:'+port)).ok}catch(e){await sl(100)}}
ok('Bedienseite läuft',up);
ok('Fremde Seite darf Code nicht ändern',(await fetch('http://127.0.0.1:'+port,{method:'POST',body:'code=1111',headers:{Origin:'http://boese.example'}})).status===403);
await start('t1');let f;const fr=async()=>{for(let i=0;i<100;i++){f=p.frames().find(x=>x.parentFrame());if(f&&await f.evaluate(()=>typeof adRun==='function'&&!!document.querySelector('#bull [data-b]')).catch(()=>false))return;await sl(100)}throw Error('kein Dartcounter')};await fr();
const x=await ctx.newPage();await x.goto('http://127.0.0.1:'+port);await x.fill('[name=code]',code);await x.click('button');
const S=()=>f.evaluate(()=>({cur:G.cur,r:G.p.map(q=>q.rem),db:DB.map(y=>y.l).join(),legs:G.p.map(q=>q.legs),t:G.p.map(q=>q.turns)}));
const w=async(n,fn,arg)=>{try{await f.waitForFunction(fn,arg,{timeout:9000});ok(n,true)}catch(e){ok(n,false,await S().catch(()=>0))}};
await w('Anzeige „Automatik an“',()=>/Automatik an/.test((document.getElementById('adchip')||{}).textContent));
thr('DB');await sl(1500);await f.click('#bull [data-b="0"]');await sl(1200);ok('Dart vom Ausbullen zählt nicht',(await S()).db===''&&(await S()).r[0]===501,await S());await pull();
await f.evaluate(()=>{document.getElementById('walk').hidden=true;callout=()=>{}});
const t0=Date.now();thr('T20');await w('T20 erscheint',()=>DB.length===1&&DB[0].l==='T20');console.log('    Verzögerung ca. '+(Date.now()-t0)+' ms');
thr('T20','S5');await w('zweiter Dart',()=>DB.map(y=>y.l).join()==='T20,5');
thr('T20','T5');await w('Erkennung verbessert den Dart',()=>DB.map(y=>y.l).join()==='T20,T5');
thr('T20','T5','S20');await w('Aufnahme 95, Ben ist dran',()=>G.p[0].rem===406&&G.cur===1);
await sl(1500);ok('steckende Darts zählen nicht für Ben',(await S()).db===''&&(await S()).r[1]===501,await S());
await p.reload();await fr2();ok('nach Neuladen nichts doppelt',(await S()).r.join()==='406,501'&&(await S()).db==='',await S());
async function fr2(){for(let i=0;i<150;i++){f=p.frames().find(y=>y.parentFrame());if(f&&await f.evaluate(()=>!!(G&&ADM)).catch(()=>false)){await sl(900);await f.evaluate(()=>{callout=()=>{}});return}await sl(100)}throw Error('nach Neuladen kein Spiel')}
await pull();
thr('S20');await w('nächste Aufnahme',()=>DB.map(y=>y.l).join()==='20');thr('S20','0');await w('daneben = 0',()=>DB.map(y=>y.l).join()==='20,0');
await pull();await w('nur 2 erkannt, gezogen: Rest 0, Anna dran',()=>G.p[1].rem===481&&G.cur===0);
// Korrektur von Hand
thr('S1');await w('Dart 1',()=>DB.length===1);await f.click('#dundo');await f.click('#dgrid [data-n="20"]');thr('S1','S20');await w('Korrektur bleibt, nächster Dart kommt dazu',()=>DB.map(y=>y.l).join()==='20,20');
thr('S1','S20','S1');await w('eingetragen',()=>G.p[0].rem===365&&G.cur===1);await f.click('#dundo');ok('Dart zurück holt nur den letzten Dart',(await S()).db==='20,20'&&(await S()).cur===0,await S());
await f.click('#dgrid [data-n="5"]');await w('korrigiert auf 45',()=>G.p[0].rem===361&&G.cur===1);await sl(800);ok('danach nichts doppelt',(await S()).db==='',await S());await pull();
// WLAN-Ausfall der Scheibe: zwei Aufnahmen verpasst
await c2.setOffline(true);thr('T20','T20','T20');await sl(900);await pull();thr('S19','S19','S19');await sl(900);await pull();await c2.setOffline(false);
await f.waitForFunction(()=>G.p[0].rem===304&&G.p[1].rem===301,null,{timeout:30000}).then(()=>ok('nach WLAN-Ausfall beide Aufnahmen da',true),async()=>ok('nach WLAN-Ausfall beide Aufnahmen da',false,await S()));
// Bust und Checkout
await f.evaluate(()=>{G.cur=1;G.p[1].rem=10;G.p[0].rem=40;render();save()});thr('S20');await w('Bust nach 1 Dart',()=>G.p[1].rem===10&&G.cur===0);thr('S20','S20');await sl(1200);ok('weitere Darts nach Bust zählen nicht',(await S()).db===''&&(await S()).r[0]===40,await S());await pull();
thr('D20');await w('Checkout D20',()=>G.p[0].legs===1&&G.p[0].hf===40);await pull();
st.running=false;st.status='stopped';push('stopped');await w('Erkennung aus: Hinweis zum Tippen',()=>/bitte tippen/.test(document.getElementById('adchip').textContent));st.running=true;st.status='throw';push('started');
// OpenDarts weg, währenddessen eine Aufnahme geworfen
await f.evaluate(()=>{callout=()=>{}});const b4=await f.evaluate(()=>({r:G.p[G.cur].rem,c:G.cur}));
down=true;socks.forEach(s=>s.destroy());thr('S2','S2','?');await pull();down=false;
await w('Verbindung zu OpenDarts weg: Aufnahme nachgeholt',b=>G.p[b.c].rem===b.r-4&&G.cur!==b.c,b4);
ok('Unlesbarer Dart zählt 0 mit Hinweis',/nicht erkannt/.test(await f.evaluate(()=>document.getElementById('msg').textContent)),await f.evaluate(()=>document.getElementById('msg').textContent));
thr('T1');await w('Wurf vor dem Reset',()=>DB.length===1);const v0=await f.evaluate(()=>G.cur);close('manual_reset','reset');await sl(900);ok('Reset füllt nicht mit Nullen auf',await f.evaluate(c=>G.cur===c&&DB.length===1,v0));await f.click('#dundo');
// Spaßmodus
await start('t2',{gm:'atc',key:'auto-atc'+code});await fr();await f.click('#bull [data-b="0"]');await f.evaluate(()=>{callout=()=>{}});await sl(900);
thr('S1');await w('Around the Clock: 1 getroffen',()=>F.p[0].t===2);thr('S1','D2','S9');await w('Doppel 2 zählt, Ben dran',()=>F.p[0].t===3&&F.cur===1);await sl(800);ok('nichts doppelt',await f.evaluate(()=>F.p[1].t===1&&F.d===0));await pull();
thr('S1');await w('Ben trifft 1',()=>F.p[1].t===2);await pull();await w('gezogen: Anna dran',()=>F.cur===0&&F.d===0);
await h.evaluate(()=>openSet());ok('Turnier-Rechner zeigt Automatik',(await h.textContent('#ovl')).includes('Automatik'));
await h.evaluate(c=>removeBoard(c),code);await sl(5000);
ok('keine Fehler',!errs.length,errs);
}finally{if(box)box.kill();await b.close();socks.forEach(s=>s.destroy());srv.close();fs.rmSync(dir,{recursive:true,force:true})}
console.log(bad?'FEHLER':'Alles OK');process.exit(bad?1:0)})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
