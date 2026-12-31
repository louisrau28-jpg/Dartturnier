// Abgleich zwischen Laptops über die echte Firebase: zwei getrennte Browser
const {chromium}=require('playwright');const path=require('path');const OUT=process.argv[2];
(async()=>{const b=await chromium.launch();let bad=0;const errs=[];const ok=(n,c,x)=>{console.log((c?'  ✓ ':'  ✗ ')+n+(x?' '+x:''));if(!c)bad++};
const url='file:///'+path.resolve(__dirname,'../dart-turnier.html').replace(/\\/g,'/');
const lap=async()=>{const c=await b.newContext({viewport:{width:1180,height:820}});await c.addInitScript(()=>sessionStorage.setItem('cvjm-pw','c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'));const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));return p};
const until=async(p,f,a)=>{try{await p.waitForFunction(f,a,{timeout:15000});return true}catch(e){return false}};
const A=await lap(),B=await lap();let msg='',code;const ans=p=>p.on('dialog',d=>{msg=d.message();d.type()==='prompt'?d.accept(code):d.accept()});ans(A);ans(B);
const codes=new Set();
try{
for(const n of ['Louis','Max'])await A.evaluate(n=>{$('name').value=n;add()},n);
await A.evaluate(()=>{H.tab='play';S.tid=5;const k=String(Date.now());window.K=k;S.sgs[k]={names:['Louis','Dartbot 3'],start:501,dout:true,legs:1,gm:'x01',done:false};const st=[{t:501,n:3,d:9},{t:90,n:2,d:6}];gameStats('s:'+k,['Louis','Dartbot 3'],{st,ls:[1,0]});LS=[1,0];LD={st};finishSingle(k,1,0)});
ok('Laptop 1 gleicht ab',await until(A,()=>SY.st==='ok'&&syLoad().v));code=await A.evaluate(()=>syCode());codes.add(code);
ok('Code unter der Spielerliste',await A.evaluate(c=>$('lkbox').textContent.includes(c),code));
await B.evaluate(()=>{$('name').value='Anna';add()});await until(B,()=>S.bk);codes.add(await B.evaluate(()=>S.bk));
if(OUT)await B.screenshot({path:OUT+'/sync1.png'});
await B.click('#lkbox [data-d="link"]');ok('Laptop 2: Namen und Spiel da',await until(B,()=>['Louis','Max','Anna'].every(n=>S.players.includes(n))&&Object.values(S.sgs).length===1&&Object.keys(arcGet().g).length===1));
for(let i=0;i<100&&!/Verbunden/.test(msg);i++)await B.waitForTimeout(100);ok('Meldung',/Verbunden/.test(msg),msg);
await B.evaluate(()=>{H.tab='play';render()});await B.click('#shist [data-ms]');ok('Laptop 2: Statistik vom Dartbot-Spiel',/167\.0/.test(await B.textContent('#mstat')));await B.click('#mstat [data-x="1"]');
await A.evaluate(()=>syncRun());ok('Laptop 1 bekommt Anna',await until(A,()=>S.players.includes('Anna')));
await B.evaluate(()=>{S.players.splice(S.players.indexOf('Max'),1);save();renamePlayer('Louis','Luis')});
ok('Laptop 2 hat gesendet',await until(B,()=>!SY.dirty&&!SY.busy&&SY.st==='ok'));await A.evaluate(()=>syncRun());
ok('Löschen und Umbenennen kommen an',await until(A,()=>!S.players.includes('Max')&&S.players.includes('Luis')&&!S.players.includes('Louis')&&S.sgs[K].names[0]==='Luis'&&Object.values(arcGet().g)[0].p[0]==='Luis'),JSON.stringify(await A.evaluate(()=>S.players)));
// gleichzeitig ändern
await Promise.all([A.evaluate(()=>{$('name').value='Tim';add()}),B.evaluate(()=>{S.phase='setup';$('name').value='Lena';add()})]);await A.waitForTimeout(3500);
for(let i=0;i<3;i++){await A.evaluate(()=>syncRun());await B.evaluate(()=>syncRun())}
const pa=await A.evaluate(()=>S.players.slice().sort().join()),pb=await B.evaluate(()=>S.players.slice().sort().join());ok('Gleichzeitig: beide haben alles',pa===pb&&pa==='Anna,Lena,Luis,Tim',pa+' / '+pb);
await A.waitForTimeout(1600);await A.evaluate(()=>syncRun());await B.evaluate(()=>syncRun());
const v=await A.evaluate(()=>syLoad().v);await A.evaluate(async()=>{SY.dirty=true;await syncRun()});await B.evaluate(async()=>{SY.dirty=true;await syncRun()});
ok('kein Hin und Her ohne Änderung',await B.evaluate(v=>syLoad().v===v,v));
// laufendes Turnier bleibt unberührt
await A.evaluate(()=>{S.phase='groups';S.groups=[S.players.slice()];save()});await B.evaluate(()=>{$('name').value='Zoe';add()});await until(B,()=>!SY.dirty&&!SY.busy);await A.evaluate(()=>syncRun());
ok('Laufendes Turnier unverändert',await A.evaluate(()=>S.players.length===4&&S.phase==='groups'));await A.waitForTimeout(1700);await A.evaluate(()=>syncRun());
await A.evaluate(()=>{S.phase='setup';SY.dirty=true;return syncRun()});ok('danach kommt Zoe dazu',await A.evaluate(()=>S.players.includes('Zoe')));await B.evaluate(()=>syncRun());ok('Zoe bleibt auf Laptop 2',await B.evaluate(()=>S.players.includes('Zoe')));
await B.evaluate(()=>{showStats()});await B.click('#statp [data-s="del"]');await until(B,()=>!SY.dirty&&!SY.busy);await A.evaluate(()=>syncRun());ok('Archiv löschen gilt überall',await A.evaluate(()=>!Object.keys(arcGet().g).length));
ok('keine Fehler',!errs.length,errs.join('|'));
}finally{for(const c of codes)if(c)await A.evaluate(c=>{clearTimeout(SY.t);clearTimeout(CB.t);return rclear(c)},c);await b.close()}
console.log(bad?'FEHLER':'Alles OK');process.exit(bad?1:0)})().catch(e=>{console.error(e);process.exit(1)});
