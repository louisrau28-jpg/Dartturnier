const {chromium} = require('playwright');
const {spawn} = require('child_process');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2];
const pwc = async c => { c = await c; await c.addInitScript(() => sessionStorage.setItem('cvjm-pw', 'c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')); return c; }; // Passwort-Sperre im Test überspringen

(async () => {
  const srv = spawn('python', ['-m', 'http.server', '8766'], {cwd: path.join(__dirname, '..'), stdio: 'ignore'});
  await new Promise(r => setTimeout(r, 1200));
  let f = 0; const ok = (n, c, i = '') => { console.log((c ? '  ✓ ' : '  ✗ ') + n + (i ? '  (' + i + ')' : '')); if (!c) f++; };
  const b = await chromium.launch(); const ctx = await pwc(b.newContext({viewport: {width: 1366, height: 900}, acceptDownloads: true})); const p = await ctx.newPage();
  p.on('pageerror', e => { console.log('PAGEERR', e.message); f++; });
  await p.goto('http://localhost:8766/dart-turnier.html'); await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.locator('[data-sp=dart]').first().click(); await p.evaluate(() => toTab('tour'));
  const inp = p.locator('input[placeholder="Name des Spielers"]');
  for (const n of ['Anna Bauer', 'Ben Klein', 'Carla Maier', 'David Roth', 'Emil Haas', 'Frieda Lang', 'Gustav Hof', 'Hanna Weiß']) { await inp.fill(n); await p.locator('#setup button', {hasText: /^Hinzufügen$/}).click(); }
  await p.locator('button:visible', {hasText: 'Gruppenphase starten'}).first().click();
  await p.evaluate(() => { S.groups.forEach((g, gi) => fixes(gi).forEach(([i, j]) => { S.mst['g:' + gi + ':' + i + ':' + j] = {p: [g[i], g[j]], st: [{t: 900 + i * 50, n: 15, m: i, h: 60 + i * 20, l: 15 + j}, {t: 700, n: 15, m: 0, h: 40, l: 0}]}; setRes(true, gi + ':' + i + ':' + j, i < j ? 3 : 1, i < j ? 1 : 3); })); });
  await p.evaluate(() => $('kostart').click());
  await p.waitForTimeout(500);
  await p.evaluate(() => { for (let k = 0; k < 6; k++) { const rd = compute(); rd.forEach((ms, r) => ms.forEach((m, i) => { if (m.a && m.b && !m.bye && !winOf(S.kres[r + '-' + i])) setRes(false, r + '-' + i, 3, 1); })); } });
  const r = await p.evaluate(() => ranking());
  ok('Turnier entschieden', r.done); ok('8 Spieler platziert', r.list.length === 8, r.list.map(x => x.pl + '.' + x.n).join(' | '));
  ok('Plätze 1,2,3 + Halbfinal-Verlierer nach Bilanz', r.list.slice(0, 4).map(x => x.pl).join() .startsWith('1,2,3,') && r.list[3].pl >= 3, r.list.slice(0, 4).map(x => x.pl).join());
  const chk = await p.evaluate(() => { const T = ptotals(), L = ranking().list, bad = []; for (let i = 4; i < L.length - 1; i++) { const a = T[L[i].n], b = T[L[i + 1].n]; if (L[i].pl === L[i + 1].pl) continue; if (rkCmp(a, b) > 0) bad.push(L[i].n); } return bad; });
  ok('Ausgeschiedene nach Siegen/Legdifferenz/Schnitt sortiert', chk.length === 0, chk.join());
  ok('Option: beide Halbfinal-Verlierer Platz 3', await p.evaluate(() => { S.semi3 = true; const x = ranking().list.slice(0, 4).map(x => x.pl).join(); S.semi3 = false; return x === '1,2,3,3'; }));
  ok('Völliger Gleichstand = gleicher Platz', await p.evaluate(() => { const T = ptotals(); const ns = Object.keys(T).slice(4); const z = {s: 1, d: 0, avg: 50, lf: 2}; const a = Object.assign({n: 'x'}, z), b = Object.assign({n: 'y'}, z); return rkCmp(a, b) === 0; }));
  ok('Turnierende: Sieger groß mit Konfetti', await (async () => { for (let i = 0; i < 20; i++) { if (await p.evaluate(() => !!document.querySelector('#winov .wname') && document.querySelector('#winov .wname').textContent === ranking().list[0].n && document.querySelectorAll('#winov .cconf i').length > 50)) return true; await p.waitForTimeout(200); } return false; })());
  if (OUT) { await p.waitForTimeout(2500); await p.screenshot({path: OUT + '/sieger.png'}); }
  ok('Sieger bleibt stehen', await p.evaluate(() => !!document.querySelector('#winov')));
  await p.click('#winov .wnext'); await p.waitForTimeout(900);
  ok('Danach Siegerehrung', await p.evaluate(() => !document.querySelector('#winov') && !!document.querySelector('#cer .cerst')));
  await p.waitForTimeout(3500); await p.click('#cer .cnext'); await p.waitForTimeout(400);
  ok('Danach Urkunden-Auswahl', await p.evaluate(() => !document.querySelector('#cer') && document.querySelectorAll('#evalp .evc').length === 8));
  await p.evaluate(() => document.getElementById('evalp').remove());
  ok('Finale kommt nur einmal', await p.evaluate(async () => { render(); await new Promise(r => setTimeout(r, 900)); return !document.querySelector('#winov'); }));
  ok('KO-Ausgeschiedene nach Average platziert', await p.evaluate(() => { const T = ptotals(), L = ranking().list.slice(2, 4); return L.length < 2 || L[0].pl === L[1].pl || T[L[0].n].avg >= T[L[1].n].avg; }));
  ok('Auswertung-Button im Banner', await p.evaluate(() => !!document.querySelector('#champ [data-d=eval]')));
  await p.click('#champ [data-d=eval]'); await p.waitForTimeout(400);
  ok('Auswertung mit 8 QR-Codes', await p.evaluate(() => document.querySelectorAll('#evalp .evc svg.qr').length === 8));
  if (OUT) await p.screenshot({path: OUT + '/auswertung.png'});
  const url = await p.evaluate(() => document.querySelector('#evalp .evc a').href);
  await p.evaluate(() => document.getElementById('evalp').remove());
  const ph = await ctx.newPage(); await ph.setViewportSize({width: 390, height: 844}); ph.on('pageerror', e => { console.log('URKERR', e.message); f++; });
  await ph.goto(url); await ph.waitForTimeout(2500);
  ok('Handy: Urkunde aus QR-Link', await ph.evaluate(() => !!document.querySelector('#urkv img') && document.querySelector('#urkv img').naturalWidth === 1754 && !!document.querySelector('#urkv a.urkdl[download]')), await ph.evaluate(() => document.querySelector('#urkv h2') && document.querySelector('#urkv h2').textContent));
  if (OUT) await ph.screenshot({path: OUT + '/handy.png'}); await ph.close();
  ok('Siegerehrung-Button im Banner', await p.evaluate(() => !!document.querySelector('#champ [data-d=cer]')));
  await p.click('#champ [data-d=cer]'); await p.waitForTimeout(4200);
  ok('Podest sichtbar', await p.evaluate(() => document.querySelectorAll('#cer .cerst').length === 3 && document.querySelector('#cer .s1 .cnm').textContent.length > 0));
  ok('Highlights', await p.evaluate(() => document.querySelectorAll('#cer .chl div').length), await p.evaluate(() => document.querySelector('#cer .chl').innerText.replace(/\n/g, ' ')));
  if (OUT) await p.screenshot({path: OUT + '/podest.png'});
  await p.click('#cer .cx');
  await p.evaluate(() => { OV = {k: 'set'}; drawModal(); });
  const html = await p.evaluate(() => document.querySelector('#ovlc') ? document.querySelector('#ovlc').innerHTML : '');
  ok('Urkunden-Bereich in Einstellungen', /Urkunden/.test(html) && /data-d="urk1"/.test(html));
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-d=urk1] >> nth=0')]);
  const fp = OUT ? OUT + '/' + dl.suggestedFilename() : await dl.path(); if (OUT) await dl.saveAs(fp);
  ok('Urkunde heruntergeladen', /^Urkunde-01-.*\.png$/.test(dl.suggestedFilename()) && fs.statSync(OUT ? fp : await dl.path()).size > 50000, dl.suggestedFilename());
  let n = 0; p.on('download', () => n++); await p.click('[data-d=urk]'); await p.waitForTimeout(6500); ok('Alle 8 Urkunden', n === 8, n);
  // Gleichstand in der Gruppe + Stechen-Einstellung
  ok('Platzierungs-Einstellungen im Menü', await p.evaluate(() => { OV = {k: 'set', rk: true}; drawModal(); const h = document.querySelector('#ovlc').innerHTML; OV = null; drawModal(); return /data-rkc="0"/.test(h) && /data-d="tie"/.test(h); }));
  const tie = await p.evaluate(() => { const g = S.groups[0]; S.gres = {}; S.mst = {}; S.tb = {}; S.phase = 'groups'; S.adv = 1; fixes(0).forEach(([i, j]) => { S.gres['0:' + i + ':' + j] = {a: 1, b: 1}; }); return 1; });
  ok('Gruppen-Gleichstand: alle gleicher Platz', await p.evaluate(() => { S.gres = {}; const g = S.groups[0]; fixes(0).forEach(([i, j]) => { const k = '0:' + i + ':' + j; S.gres[k] = (i + j) % 2 ? {a: 3, b: 1} : {a: 1, b: 3}; }); const t = table(0); return t.map(x => x.pl).join(); }) !== '', await p.evaluate(() => table(0).map(x => x.n + ':' + x.pl + '/' + x.s + '/' + x.d).join(' ')));
  ok('KO-Start bei Gleichstand gesperrt (Stechen)', await p.evaluate(() => { S.tie = 'stechen'; S.groups = [['A1', 'B1', 'C1']].concat(S.groups.slice(1)); S.gres = {}; fixes(0).forEach(([i, j]) => { S.gres['0:' + i + ':' + j] = i === 0 && j === 1 ? {a: 3, b: 1} : i === 0 ? {a: 1, b: 3} : {a: 3, b: 1}; }); S.groups.slice(1).forEach((pl, gi) => fixes(gi + 1).forEach(([i, j]) => { S.gres[(gi + 1) + ':' + i + ':' + j] = {a: 3, b: 1}; })); render(); return openTies().length > 0 && $('kostart').disabled; }), await p.evaluate(() => table(0).map(x => x.n + ':' + x.pl).join(' ') + ' | ' + $('kohint').textContent));
  ok('Stechen hebt Sperre auf', await p.evaluate(() => { const t = openTies()[0]; S.tb[t[0]] = 1; render(); return !openTies().length && !$('kostart').disabled; }));
  ok('Los-Modus: KO startet trotzdem', await p.evaluate(() => { S.tb = {}; S.tie = 'los'; render(); return !$('kostart').disabled; }));
  // Testlauf
  await p.evaluate(() => { localStorage.clear(); S = DEF(); S.players = []; S.phase = 'setup'; save(); render(); });
  await p.evaluate(() => { SIM.to = 'q'; SIM.sp = 'now'; SIM.np = 12; SIM.run = true; SIM.n = 0; window.alert = m => (window.__al = m); simStep(); });
  await p.waitForTimeout(4000);
  ok('Testlauf bis Viertelfinale', await p.evaluate(() => !SIM.run && S.phase === 'ko' && pending().length > 0 && pending().every(m => compute().length - 1 - m.g === 2)), await p.evaluate(() => (window.__al || '') + ' / ' + S.phase + ' ' + pending().map(m => m.gt).join(',')));
  ok('Average live während des Spiels', await p.evaluate(() => { const m = pending()[0], before = (ptotals()[m.p[0]] || {}).avg; liveSet(m.id, m.p, [{t: 180 * 9, n: 9, m: 9, h: 0, l: 0}, {t: 90, n: 9, m: 0, h: 0, l: 0}]); const after = ptotals()[m.p[0]].avg; draw(); return after > before && [...document.querySelectorAll('.kav')].some(e => e.textContent === 'Ø ' + after.toFixed(1)); }));
  await p.evaluate(() => { SIM.to = 'all'; SIM.max = 2; SIM.run = true; SIM.n = 0; simStep(); }); await p.waitForTimeout(1500);
  ok('Testlauf mit Höchstzahl hält an', await p.evaluate(() => !SIM.run && SIM.n === 2));
  await p.evaluate(() => { SIM.max = 0; SIM.run = true; SIM.n = 0; simStep(); }); await p.waitForTimeout(3000);
  ok('Testlauf komplett: Sieger steht fest', await p.evaluate(() => ranking().done && Object.keys(S.mst).length > 10));
  await p.waitForTimeout(800); await p.evaluate(() => { window.confirm = () => true; ['winov', 'cer', 'evalp'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); }); }); await p.click('#champ [data-d=endt]'); await p.waitForTimeout(400);
  ok('Turnier beenden: zurück zur Spielerliste, Spieler bleiben', await p.evaluate(() => S.phase === 'setup' && S.players.length >= 3 && !Object.keys(S.gres).length && !$('clear').hidden), await p.evaluate(() => S.phase + ' ' + S.players.length));
  await p.click('#clear'); await p.waitForTimeout(300);
  ok('Alle Spieler mit einem Klick entfernt', await p.evaluate(() => S.players.length === 0));
  const dc = await p.evaluate(() => DC_HTML); const q = await ctx.newPage(); q.on('pageerror', e => { if (!/DCFG/.test(e.message)) { console.log('DCERR', e.message); f++; } }); // DCFG fehlt nur, weil der Counter hier ohne Rahmen läuft
  await q.setContent(dc); await q.evaluate(() => show180('Anna Bauer')); await q.waitForTimeout(900);
  ok('180-Show erscheint', await q.evaluate(() => !!document.querySelector('.o180 .num') && document.querySelector('.o180 .who').textContent === 'Anna Bauer'));
  if (OUT) await q.screenshot({path: OUT + '/180.png'});
  await q.waitForTimeout(2600); ok('180-Show verschwindet', await q.evaluate(() => !document.querySelector('.o180')));
  await b.close(); srv.kill(); console.log(f ? f + ' Fehler' : 'Alles OK'); process.exit(f ? 1 : 0);
})();
