// Design-Auswahl prüfen: jede Option, Vorlagen, eigene Farben/Bilder/Designs, Speichern, Zurücksetzen (node des.js [Bilderordner])
const {chromium} = require('playwright'), path = require('path'); const OUT = process.argv[2];
(async () => {
  let f = 0; const ok = (n, c, i = '') => { console.log((c ? '  ✓ ' : '  ✗ ') + n + (i !== '' ? '  (' + i + ')' : '')); if (!c) f++; };
  const b = await chromium.launch(), x = await b.newContext({viewport: {width: 1871, height: 884}});
  await x.addInitScript(() => { try { sessionStorage.setItem('cvjm-pw', 'c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'); } catch (e) {} }); await x.route('**firebasedatabase**', r => r.abort());
  const U = 'file:///' + path.resolve(__dirname, '../dart-turnier.html').replace(/\\/g, '/'), p = await x.newPage(); p.on('pageerror', e => { console.log('PAGEERR', e.message); f++; });
  const shot = n => OUT ? p.screenshot({path: OUT + '/des_' + n + '.png'}) : 0;
  const tab = k => p.evaluate(k => { DTAB = DTABS[k] ? k : Object.keys(DTABS).find(t => DTABS[t][1].includes(k)); drawDesign(); }, k);
  const pick = async (k, v) => { await tab(k); await p.click(`[data-ds="${k}"][data-v="${v}"]`); };
  const wide = () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  await p.goto(U); await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));
  await p.evaluate(() => { S.name = 'Fußball Weihnachtsdartturnier'; S.players = 'Anna,Ben,Carla,David,Emil,Frieda,Gustav,Hanna'.split(','); save(); render(); });
  await p.evaluate(() => openSet()); await p.click('#ovlc [data-d=design]'); ok('Design öffnet sich', await p.isVisible('#dsgn')); await shot('vorlagen');
  ok('jede Option ist in genau einem Reiter', await p.evaluate(() => Object.keys(DZ).every(k => Object.values(DTABS).filter(t => t[1].includes(k)).length === 1 && DZ0[k] in DZ[k][1])));
  await p.evaluate(() => { DTAB = 'hg'; drawDesign(); }); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-ds=bi][data-v=an]')]); await fc.setFiles(path.resolve(__dirname, '../icon-512.png'));
  await p.waitForFunction(() => DS.bi === 'an' && document.getElementById('bgimg') && localStorage.getItem('cvjm-bgimg')); ok('eigenes Bild gespeichert und sichtbar', true); await shot('bild');
  const keys = await p.evaluate(() => Object.entries(DZ).flatMap(([k, [, o]]) => Object.keys(o).map(v => [k, v]))); let bad = [];
  for (const [k, v] of keys.filter(q => q[0] !== 'bi').concat([['bi', 'aus'], ['bi', 'an'], ['bi', 'aus']])) { await pick(k, v); if (!await p.evaluate(([k, v]) => { const css = DZ[k][1][v][1], st = document.documentElement.style; return JSON.parse(localStorage.getItem('cvjm-design'))[k] === v && document.body.getAttribute('data-z-' + k) === v && document.querySelector(`[data-ds="${k}"][data-v="${v}"]`).getAttribute('aria-pressed') === 'true' && Object.keys(css).every(n => /^c[123]$/.test(n) || st.getPropertyValue('--' + n) === String(css[n])) && document.documentElement.scrollWidth <= innerWidth; }, [k, v])) bad.push(k + ':' + v); }
  ok('alle Optionen wirken und werden gespeichert', !bad.length, bad.join() || keys.length);
  const missing = await p.evaluate(async () => { const r = []; for (const [k, o] of Object.entries(DZ.tf[1])) { const fam = o[1].tf; await document.fonts.load('40px ' + fam, 'Aß'); if (![...document.fonts].some(x => '"' + x.family.replace(/"/g, '') + '"' === fam && x.status === 'loaded')) r.push(k); } return r; }); ok('alle Titelschriften eingebettet', !missing.length, missing.join());
  await pick('ac', 'eigen'); const con = await p.evaluate(() => ['#ffff00', '#000000', '#ffffff', '#ff00aa', '#777777'].map(h => { const i = document.querySelector('[data-dc=acx]'); i.value = h; i.dispatchEvent(new Event('input', {bubbles: true})); return +(1.05 / (lumi(hex3(document.documentElement.style.getPropertyValue('--a2'))) + .05)).toFixed(1); }));
  ok('eigene Farbe: weiße Schrift bleibt lesbar', con.every(c => c >= 3.5), con.join(' / '));
  await tab('vl'); const vb = [];
  for (const v of await p.evaluate(() => Object.keys(DVOR))) {
    await p.click(`[data-ds=vor][data-v=${v}]`); await p.evaluate(() => document.fonts.ready);
    if (!await p.evaluate(v => Object.entries(DVOR[v][1]).every(([k, x]) => x in DZ[k][1] && DS[k] === x) && document.querySelector(`[data-ds=vor][data-v=${v}]`).getAttribute('aria-pressed') === 'true', v) || !await wide()) vb.push(v);
  } ok('alle Vorlagen', !vb.length, vb.join());
  for (let i = 0; i < 15; i++) await p.click('[data-ds=zufall]'); ok('Zufall liefert gültige Designs', await p.evaluate(() => Object.keys(DZ).every(k => DS[k] in DZ[k][1])));
  p.once('dialog', d => d.accept('<b>Test</b>')); const sig = () => p.evaluate(() => JSON.stringify(DS)), s0 = await sig(); await p.click('[data-ds=favneu]'); await p.click('[data-ds=std]'); await p.click('[data-ds=fav]');
  ok('eigenes Design merken und laden', await sig() === s0 && await p.evaluate(() => document.querySelector('.dfav').textContent.includes('<b>Test</b>')));
  p.once('dialog', d => d.accept()); await p.click('[data-ds=favx]'); ok('eigenes Design löschen', !await p.$('.dfav')); await p.click('[data-ds=std]');
  for (const [k, v] of [['ac', 'rot'], ['bg', 'schwarz'], ['bo', 'stark'], ['tc', 'gold'], ['bs', 'aus']]) await pick(k, v);
  await p.click('.df [data-ds=zu]'); ok('Design schließt', !await p.$('#dsgn')); await p.reload(); await p.evaluate(() => { H.view = 'sport'; render(); });
  ok('nach Neuladen noch da', await p.evaluate(() => DS.ac === 'rot' && getComputedStyle(document.querySelector('#tname')).color === 'rgb(240, 189, 74)' && document.body.classList.contains('nospin')));
  if (OUT) for (const v of await p.evaluate(() => Object.keys(DVOR))) { await p.evaluate(v => { DS = vorOf(v); applyDesign(); fitView(); }, v); await p.evaluate(() => document.fonts.ready); await p.screenshot({path: OUT + '/vs_' + v + '.jpg', type: 'jpeg', quality: 80}); }
  await p.evaluate(() => { startGroups(); pending().slice(0, 6).forEach((m, i) => setRes(m.isG, m.key, 2, i % 2)); }); await p.waitForTimeout(1300); let sc = [];
  for (const v of await p.evaluate(() => Object.keys(DVOR))) { await p.evaluate(v => { DS = vorOf(v); applyDesign(); fitView(); }, v); await p.evaluate(() => document.fonts.ready); if (!await p.evaluate(() => { fitView(); return document.documentElement.scrollHeight <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth; })) sc.push(v); if (OUT) await p.screenshot({path: OUT + '/vg_' + v + '.jpg', type: 'jpeg', quality: 80}); }
  ok('Gruppen ohne Scrollen in jeder Vorlage', !sc.length, sc.join());
  await p.evaluate(() => openSet()); await p.click('#ovlc [data-d=design]'); ok('auch aus ⚙ erreichbar', await p.isVisible('#dsgn') && !await p.isVisible('#ovl')); await p.click('[data-ds=std]'); ok('Standard stellt alles zurück', await p.evaluate(() => JSON.stringify(DS) === JSON.stringify(DZ0) && !document.querySelector('#bgimg,#bgpat,#bgfx')));
  for (const [w, h] of [[1180, 820], [820, 1180], [390, 844]]) { await p.setViewportSize({width: w, height: h}); await p.evaluate(() => { const d = document.getElementById('dsgn'); if (d) d.remove(); S.phase = 'setup'; render(); }); let z = []; for (const k of await p.evaluate(() => Object.keys(DZ.tf[1]))) if (!await p.evaluate(k => { DS.tf = k; DS.ts = 'l'; DS.tw = 'weit'; applyDesign(); fitView(); const n = $('tname'); return n.scrollWidth <= n.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth; }, k)) z.push(k); ok('langer Name passt bei ' + w + ' px, alle Schriften', !z.length, z.join()); }
  await p.evaluate(() => openDesign()); await shot('handy');
  await p.evaluate(() => { localStorage.setItem('cvjm-design', '{"tf":"gibtsnicht","ac":"__proto__","bg":5,"acx":"red;}"}'); localStorage.setItem('cvjm-design-fav', '{kaputt'); }); await p.reload(); ok('kaputte Einstellung schadet nicht', await p.evaluate(() => JSON.stringify(DS) === JSON.stringify(DZ0) && DFAV.length === 0));
  await b.close(); console.log(f ? f + ' FEHLER' : 'Alles OK'); process.exit(f ? 1 : 0);
})().catch(e => { console.log('FEHLER', e.message); process.exit(1); });
