// Design-Auswahl prüfen: jede Option, Speichern, Zurücksetzen, Scheiben unberührt (node des.js [Bilderordner])
const {chromium} = require('playwright'), path = require('path'); const OUT = process.argv[2];
(async () => {
  let f = 0; const ok = (n, c, i = '') => { console.log((c ? '  ✓ ' : '  ✗ ') + n + (i !== '' ? '  (' + i + ')' : '')); if (!c) f++; };
  const b = await chromium.launch(), x = await b.newContext({viewport: {width: 1871, height: 884}}); await x.addInitScript(() => { try { sessionStorage.setItem('cvjm-pw', 'c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'); } catch (e) {} }); await x.route('**firebasedatabase**', r => r.abort());
  const U = 'file:///' + path.resolve(__dirname, '../dart-turnier.html').replace(/\\/g, '/'), p = await x.newPage(); p.on('pageerror', e => { console.log('PAGEERR', e.message); f++; });
  const shot = n => OUT ? p.screenshot({path: OUT + '/des_' + n + '.png'}) : 0;
  await p.goto(U); await p.locator('button', {hasText: 'Dartturnier'}).first().click();
  await p.evaluate(() => { S.name = 'Fußball Weihnachtsdartturnier'; S.players = 'Anna,Ben,Carla,David,Emil,Frieda,Gustav,Hanna'.split(','); save(); render(); });
  await p.evaluate(() => document.fonts.ready); await shot('start');
  await p.click('#dsb'); ok('Design öffnet sich', await p.isVisible('#dsgn')); await shot('offen');
  const keys = await p.evaluate(() => Object.entries(DZ).flatMap(([k, [, o]]) => Object.keys(o).map(v => [k, v]))); let bad = [];
  for (const [k, v] of keys) { await p.click(`[data-ds="${k}"][data-v="${v}"]`); if (!await p.evaluate(([k, v]) => { const css = DZ[k][1][v][1], st = document.documentElement.style; return JSON.parse(localStorage.getItem('cvjm-design'))[k] === v && document.querySelector(`[data-ds="${k}"][data-v="${v}"]`).getAttribute('aria-pressed') === 'true' && Object.keys(css).every(n => st.getPropertyValue('--' + n) === String(css[n])) && document.documentElement.scrollWidth <= innerWidth; }, [k, v])) bad.push(k + ':' + v); }
  ok('alle Optionen wirken und werden gespeichert', !bad.length, bad.join() || keys.length);
  const missing = await p.evaluate(async () => { const r = []; for (const [k, o] of Object.entries(DZ.tf[1])) { const fam = o[1].tf; await document.fonts.load('40px ' + fam, 'Aß'); if (![...document.fonts].some(x => '"' + x.family.replace(/"/g, '') + '"' === fam && x.status === 'loaded')) r.push(k); } return r; }); ok('alle Titelschriften eingebettet', !missing.length, missing.join());
  for (const [k, v] of [['tf', 'russo'], ['ac', 'rot'], ['bg', 'schwarz'], ['bo', 'stark'], ['tc', 'gold'], ['bs', 'aus']]) await p.click(`[data-ds="${k}"][data-v="${v}"]`);
  await p.click('.df [data-ds=zu]'); ok('Design schließt', !await p.$('#dsgn')); await p.reload(); await p.evaluate(() => { H.view = 'sport'; render(); });
  ok('nach Neuladen noch da', await p.evaluate(() => DS.ac === 'rot' && getComputedStyle(document.querySelector('#tname')).color === 'rgb(240, 189, 74)' && document.body.classList.contains('nospin')));
  await p.evaluate(() => { startGroups(); pending().slice(0, 6).forEach((m, i) => setRes(m.isG, m.key, 2, i % 2)); }); await p.waitForTimeout(1300); await shot('gruppen_rot');
  await p.evaluate(() => openSet()); await p.click('#ovlc [data-d=design]'); ok('auch aus ⚙ erreichbar', await p.isVisible('#dsgn') && !await p.isVisible('#ovl')); await p.click('[data-ds=std]'); ok('Standard stellt alles zurück', await p.evaluate(() => JSON.stringify(DS) === JSON.stringify(DZ0)));
  await p.waitForTimeout(400); await shot('gruppen'); ok('Gruppen ohne Scrollen', await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 1));
  for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) { await p.setViewportSize({width: w, height: h}); await p.evaluate(() => { const d = document.getElementById('dsgn'); if (d) d.remove(); S.phase = 'setup'; render(); }); let z = []; for (const k of await p.evaluate(() => Object.keys(DZ.tf[1]))) if (!await p.evaluate(k => { DS.tf = k; DS.ts = 'l'; applyDesign(); fitView(); const n = $('tname'); return n.scrollWidth <= n.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }, k)) z.push(k); ok('langer Name passt bei ' + w + ' px, alle Schriften', !z.length, z.join()); }
  await p.evaluate(() => localStorage.setItem('cvjm-design', '{"tf":"gibtsnicht","ac":"__proto__","bg":5}')); await p.reload(); ok('kaputte Einstellung schadet nicht', await p.evaluate(() => JSON.stringify(DS) === JSON.stringify(DZ0)));
  const m = await x.newPage(); m.on('pageerror', e => { console.log('PAGEERR', e.message); f++; }); await m.setViewportSize({width: 700, height: 700}); await m.goto(U); await m.evaluate(() => { document.body.innerHTML = '<div style="position:fixed;inset:0;background:#eef;z-index:999">' + boardSVG() + '</div>'; }); if (OUT) await m.screenshot({path: OUT + '/des_scheibe.png'});
  await b.close(); console.log(f ? f + ' FEHLER' : 'Alles OK'); process.exit(f ? 1 : 0);
})().catch(e => { console.log('FEHLER', e.message); process.exit(1); });
