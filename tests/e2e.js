// Gesamttest Dartturnier: Dashboard (Chrome) + Scheiben (iPads mit Safari-Engine) über Firebase.
// Start:  cd tests && npm i && npx playwright install chromium webkit && node e2e.js
// Die Seite wird lokal über http://localhost:8765 geladen (startet bei Bedarf einen Python-Server).
const {chromium, webkit, devices} = require('playwright');
const {spawn} = require('child_process');
const path = require('path');
const http = require('http');

const BASE = 'http://localhost:8765/dart-turnier.html';
const R = []; let fails = 0;
const ok = (name, cond, info = '') => { R.push([cond ? 'OK  ' : 'FEHL', name, info]); if (!cond) fails++; console.log((cond ? '  ✓ ' : '  ✗ ') + name + (info ? '  (' + info + ')' : '')); };
const pwc = async c => { c = await c; await c.addInitScript(() => sessionStorage.setItem('cvjm-pw', 'c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172')); return c; }; // Passwort-Sperre im Test überspringen
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(fn, ms = 15000, step = 250) { const t = Date.now(); while (Date.now() - t < ms) { try { const v = await fn(); if (v) return v; } catch (e) {} await sleep(step); } return null; }
const up = () => new Promise(r => http.get(BASE, res => { res.resume(); r(res.statusCode === 200); }).on('error', () => r(false)));

(async () => {
  let srv = null;
  if (!(await up())) { srv = spawn('python', ['-m', 'http.server', '8765'], {cwd: path.join(__dirname, '..'), stdio: 'ignore'}); await until(up, 8000); }
  const cr = await chromium.launch(), wk = await webkit.launch();
  const errs = [];
  const watch = (p, who) => p.on('pageerror', e => errs.push(who + ': ' + e.message));

  // ---------- Dashboard ----------
  console.log('\nDashboard');
  const host = await (await pwc(cr.newContext({viewport: {width: 1366, height: 768}}))).newPage(); watch(host, 'Dashboard');
  await host.goto(BASE); await host.evaluate(() => localStorage.clear()); await host.reload();
  await host.locator('button', {hasText: 'Dartturnier'}).first().click();
  const inp = host.locator('input[placeholder="Name des Spielers"]');
  for (const n of ['Anna Bauer', 'Ben Klein', 'Carla Maier', 'David Roth', 'Emil Haas', 'Frieda Lang', 'Gustav Hof', 'Hanna Weiß']) { await inp.fill(n); await host.locator('button', {hasText: /^Hinzufügen$/}).click(); }
  await host.locator('button:visible', {hasText: 'Gruppenphase starten'}).first().click();
  ok('Gruppenphase startet im Dashboard-Modus', await until(() => host.evaluate(() => document.body.classList.contains('tmode'))));
  ok('Zwei Gruppen sichtbar', await until(() => host.evaluate(() => S.groups.length === 2 && [...document.querySelectorAll('.gcard h3')].filter(h => /Gruppe [AB]/.test(h.textContent)).length === 2)));
  ok('Logo wie Startseite rechts im Header', await host.evaluate(() => !!document.querySelector('header .cvmark img[data-logo]') && document.querySelector('header .cvmark .lt b').textContent === 'CVJM Dettingen'));
  const bk = await until(() => host.evaluate(() => S.bk && CB.st === 'ok' && S.bk), 15000);
  ok('Cloud-Sicherung angelegt', !!bk, bk);
  ok('Sicherung liegt in Firebase', await until(() => host.evaluate(async c => { const d = await (await fetch(FB + c + '/backup.json')).json(); return d && JSON.parse(d.s).players.length === 8; }, bk)));
  ok('Gruppen passen ohne Scrollen', await host.evaluate(() => document.documentElement.scrollHeight <= innerHeight + 2), await host.evaluate(() => document.documentElement.scrollHeight + '/' + innerHeight));

  const [c1, c2, c3] = await host.evaluate(() => [newBoard(), newBoard(), newBoard()]);
  await host.evaluate(c => openQR(c), c1);
  ok('QR-Code wird angezeigt', await host.evaluate(() => !!document.querySelector('#ovlc .qrbox svg')));

  // ---------- Scheiben ----------
  console.log('\nScheiben verbinden');
  const ipad = devices['iPad (gen 7) landscape'];
  const mk = async (code, who, dev = ipad, init) => { const c = await wk.newContext(dev); if (init) await c.addInitScript(init); const p = await c.newPage(); watch(p, who); await p.goto(BASE + '#board=' + code); return p; };
  const B = await mk(c1, 'Scheibe 1'), C = await mk(c2, 'Scheibe 2');
  ok('Scheibe 1 verbunden (grün am Dashboard)', await until(() => host.evaluate(c => alive(SES[c]), c1), 20000));
  ok('Scheibe 2 verbunden (grün am Dashboard)', await until(() => host.evaluate(c => alive(SES[c]), c2), 20000));
  ok('QR-Dialog zeigt nach Verbindung Haken statt Code', await until(() => host.evaluate(() => !!document.querySelector('#ovlc .qrdone'))));
  await host.evaluate(() => { OV = null; drawModal(); });
  ok('Spielliste auf Scheibe 1', await until(() => B.evaluate(() => document.querySelectorAll('[data-bp]').length > 0)));

  const D = await mk(c1, 'Fremdes iPad', devices['iPhone 13']);
  ok('Zweites Gerät mit gleichem Code wird abgewiesen', await until(() => D.evaluate(() => /gehört schon/.test(document.getElementById('bmsg').textContent))), await D.evaluate(() => document.getElementById('bmsg').textContent).catch(() => ''));
  ok('Scheibe 1 bleibt dabei verbunden', await B.evaluate(() => !!BR));

  const frame = async p => { const f = await until(() => p.frames().find(f => f !== p.mainFrame() && f.url() === 'about:srcdoc'), 8000);
    if (f) { const b = f.locator('#bull:not([hidden]) [data-b]').first(); try { await b.waitFor({timeout: 2500}); BULLSEEN = true; await b.click(); } catch (e) {} }
    return f; };
  let BULLSEEN = false, ASKS = 0;
  const pick = async p => { await p.locator('[data-bp]:not([disabled])').first().click(); return until(() => p.evaluate(() => BVIEW === 'game' && BR.cur && BR.cur.p), 15000); };

  console.log('\nSpiele wählen');
  const g1 = await pick(B); ok('Scheibe 1 startet ein Spiel', !!g1, g1 && g1.join(' : '));
  ok('Dashboard markiert Scheibe 1 als spielend', await until(() => host.evaluate(c => SES[c].st === 'run', c1)));
  ok('Belegte Spiele auf Scheibe 2 gesperrt', await until(() => C.evaluate(() => document.querySelectorAll('[data-bp][disabled]').length > 0)));
  const g2 = await pick(C); ok('Scheibe 2 startet gleichzeitig ein anderes Spiel', !!g2 && !g2.some(n => g1.includes(n)), g2 && g2.join(' : '));

  let F = await frame(B);
  ok('Ausbullen erscheint vor dem Spiel', BULLSEEN);
  ok('Scoreboard mit 2 Spielern', (await F.locator('.sbp').count()) === 2);
  ok('Walk-on: Namen mit Flagge und GAME ON!', await F.evaluate(() => !document.getElementById('walk').hidden && /GAME ON/.test(document.getElementById('walk').textContent) && document.querySelectorAll('#walk .flag').length === 2));
  ok('Walk-on verschwindet wieder', await until(() => F.evaluate(() => document.getElementById('walk').hidden), 6000));
  ok('Flaggen zufällig gesetzt', await F.evaluate(() => Array.isArray(G.fl) && G.fl.length === 2 && G.fl[0] !== G.fl[1]), await F.evaluate(() => JSON.stringify(G.fl)));
  ok('Sprechen-Knopf liegt in den Einstellungen', await F.evaluate(() => !!document.querySelector('#set #mic') && !document.querySelector('.row #mic')));
  ok('Schwarzer Hintergrund, weiße Schrift', await F.evaluate(() => getComputedStyle(document.body).backgroundColor === 'rgb(0, 0, 0)' && getComputedStyle(document.body).color === 'rgb(255, 255, 255)'));

  console.log('\nFalsches Spiel / anderes Spiel');
  await F.evaluate(() => { window.confirm = () => true; document.getElementById('back').click(); });
  ok('Nach "Anderes Spiel" wieder Spielliste', await until(() => B.evaluate(() => BVIEW === 'list' && !BR.cur)));
  ok('Spiel am Dashboard wieder frei', await until(() => host.evaluate(c => SES[c].st === 'idle', c1)));
  const g1b = await pick(B); ok('Neues Spiel auf Scheibe 1 wählbar', !!g1b, g1b && g1b.join(' : '));
  F = await frame(B);

  console.log('\nVollbild');
  await B.click('#bfs');
  ok('Vollbild-Schalter an', await B.evaluate(() => BFIT && document.body.classList.contains('bfit')));
  ok('Hinweis für festes Vollbild (Home-Bildschirm) am iPad', await B.evaluate(() => !document.getElementById('bguide').hidden));
  await B.click('#bguide [data-gx]');
  ok('Dartcounter im Vollbild ohne Scrollen', await until(() => F.evaluate(() => document.documentElement.classList.contains('fit') && document.documentElement.scrollHeight <= document.documentElement.clientHeight + 1)));
  ok('Wischen scrollt nicht', await F.evaluate(() => { const e = new Event('touchmove', {bubbles: true, cancelable: true}); document.querySelector('.sb').dispatchEvent(e); return e.defaultPrevented; }));
  await B.reload();
  ok('Vollbild bleibt nach Neuladen an', await until(() => B.evaluate(() => BFIT && document.body.classList.contains('bfit'))));
  F = await frame(B);
  ok('Spiel läuft nach Neuladen weiter, weiter ohne Scrollen', await until(() => F.evaluate(() => document.documentElement.classList.contains('fit'))));

  console.log('\nDarts und Anzeige');
  await F.locator('#dgrid button', {hasText: /^20$/}).click();
  ok('Rest im Kreis sofort abgezogen', await until(async () => (await F.locator('#sp0 .rem, #sp1 .rem').allTextContents()).includes('481'), 5000), await F.locator('#dtxt').textContent());
  ok('Dart-Anzeige groß', await F.evaluate(() => parseFloat(getComputedStyle(document.getElementById('dtxt')).fontSize) >= 24));
  await F.locator('#dundo').click();

  console.log('\nStimme (Russ-Bray-Ansage)');
  await F.evaluate(() => { window.__said = []; window.SpeechSynthesisUtterance = window.SpeechSynthesisUtterance || function (t) { this.text = t; }; Object.defineProperty(window, 'speechSynthesis', {configurable: true, value: {speaking: false, pending: false, cancel() {}, resume() {}, getVoices: () => [], speak(u) { __said.push(u.text); setTimeout(() => u.onend && u.onend(), 0); }}}); });
  await F.locator('#imode button', {hasText: 'Summe'}).click();
  const said = () => F.evaluate(() => __said.splice(0).join(' '));
  const thr = async v => { await F.locator('#kpad [data-k="C"]').click(); for (const d of String(v)) await F.locator('#kpad [data-k="' + d + '"]').click(); await F.locator('#ok').click(); for (let k = 0; k < 2; k++) { await sleep(60); const q = F.locator('#ask:not([hidden]) .pri').first(); if (await q.count()) { ASKS++; await q.click(); } } await sleep(150); return said(); };
  let t = await thr(180); ok('180 → "One hundred … and … eighty!"', /One hundred and eighty!/.test(t), t);
  t = await thr(0); ok('0 → "No score!"', /No score!/.test(t), t);
  t = await thr(180);
  t = await thr(26); ok('Finish möglich → "…, you require 141."', /you require 141\./.test(t), t);
  t = await thr(150); ok('Bust → "No score!"', /No score!/.test(t), t);
  t = await thr(100); ok('100 → "One hundred!"', /One hundred!/.test(t), t);
  t = await thr(141); ok('Leg → "Game shot! and the first leg!"', /Game shot! and the first leg!/.test(t), t);
  ok('Danach "… to throw first. Game on!"', /to throw first\. Game on!/.test(t), t);
  ok('Legs im Scoreboard 1 : 0', (await F.locator('#sl0').textContent()) === '1' && (await F.locator('#sl1').textContent()) === '0');
  const st = await F.evaluate(() => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [document.getElementById('s' + k + '_0').textContent, document.getElementById('s' + k + '_1').textContent]));
  ok('Statistik: 180er gezählt (2 : 0)', st[3][0] === '2' && st[3][1] === '0', JSON.stringify(st));
  ok('Statistik: 100+ gezählt (0 : 1)', st[5][0] === '0' && st[5][1] === '1');
  ok('Statistik: High Finish 141', st[6][0] === '141');
  ok('Statistik: Best Leg 12 Darts', st[7][0] === '12 D');
  ok('Statistik: 3-Dart-Schnitt', st[0][0] === (501 / 12 * 3).toFixed(1), st[0][0]);
  ok('Statistik: First 9 und Checkout-Quote', st[1][0] !== '–' && /%/.test(st[2][0]), JSON.stringify(st[1].concat(st[2])));
  for (const v of [180, 0, 180, 0, 141]) t = await thr(v);
  ok('Zweites Leg → "and the second leg!"', /and the second leg!/.test(t), t);
  t = await thr(140); ok('140 → "One hundred and 40!"', /One hundred and 40!/.test(t), t);
  for (const v of [0, 180, 0, 140, 0, 41]) t = await thr(v);
  ok('Match → "Game shot! and the match!"', /Game shot! and the match!/.test(t), t);
  ok('Siegerfenster erscheint', await F.evaluate(() => !document.getElementById('win').hidden));
  ok('Ergebnis kommt am Dashboard an', await until(() => host.evaluate(() => Object.values(S.gres).some(r => r.a + r.b === 3))), await host.evaluate(() => JSON.stringify(S.gres)));
  ok('Scheibe 1 wieder frei', await until(() => host.evaluate(c => SES[c].st === 'idle', c1)));
  ok('Scheibe 1 zeigt nach dem Sieg die Spielliste', await until(() => B.evaluate(() => BVIEW === 'list'), 12000));

  console.log('\nStart vom Dashboard ohne Rückfrage');
  await host.evaluate(() => { const it = boardItems().find(i => !i.busy); askStart(it.id[0] === 'g', it.id.slice(2)); });
  ok('Keine Zwischenabfrage am Dashboard', await host.evaluate(() => !MD));
  ok('Spiel geht direkt auf die freie Scheibe', await until(() => B.evaluate(() => BVIEW === 'game' && !!BR.cur)));

  console.log('\nApp vom Home-Bildschirm');
  const E = await mk(c3, 'App', ipad, () => Object.defineProperty(navigator, 'standalone', {get: () => true}));
  ok('Als App: festes Vollbild automatisch an, kein Schalter', await until(() => E.evaluate(() => APP && BFIT && document.getElementById('bfs').hidden && document.body.classList.contains('bfit'))));

  console.log('\nDashboard neu laden');
  await host.reload(); await sleep(800);
  if (await host.evaluate(() => H.view === 'hub')) await host.locator('button', {hasText: 'Dartturnier'}).first().click();
  ok('Scheiben nach Neuladen wieder da', await until(() => host.evaluate(cs => cs.every(c => SES[c]), [c1, c2, c3])));
  ok('Laufende Spiele bleiben zugeordnet', await host.evaluate(cs => SES[cs[0]].st === 'run' && SES[cs[1]].st === 'run', [c1, c2]));

  console.log('\nCloud-Sicherung auf neuem Rechner laden');
  ok('Ergebnis auch in der Cloud', await until(() => host.evaluate(async c => { const d = await (await fetch(FB + c + '/backup.json')).json(); return Object.keys(JSON.parse(d.s).gres).length >= 1; }, bk)));
  const N = await (await pwc(cr.newContext({viewport: {width: 1366, height: 768}}))).newPage(); watch(N, 'Neuer Rechner');
  N.on('dialog', d => d.type() === 'prompt' ? d.accept(bk) : d.accept());
  await N.goto(BASE); await N.locator('button', {hasText: 'Dartturnier'}).first().click();
  await N.evaluate(() => cloudLoad());
  ok('Turnier aus der Cloud geladen (Spieler, Phase, Ergebnisse)', await until(() => N.evaluate(c => S.players.length === 8 && S.phase === 'groups' && Object.keys(S.gres).length >= 1 && S.bk === c, bk)));
  ok('Geladenes Turnier wird angezeigt', await N.evaluate(() => document.body.classList.contains('tmode')));

  console.log('\nEchte Sprachausgabe (Chrome)');
  const G = await (await cr.newContext()).newPage(); await G.goto(BASE);
  ok('Passwort-Sperre erscheint', await until(() => G.evaluate(() => !!document.querySelector('#pwgate') && document.body.classList.contains('pwmode'))));
  await G.fill('#pwgate input', '1234'); await G.press('#pwgate input', 'Enter'); await sleep(400);
  ok('Falsches Passwort abgelehnt', await G.evaluate(() => !!document.querySelector('#pwgate') && !document.querySelector('#pwgate .pwerr').hidden));
  await G.fill('#pwgate input', '1893'); await G.press('#pwgate input', 'Enter');
  ok('Richtiges Passwort öffnet die Seite', await until(() => G.evaluate(() => !document.querySelector('#pwgate') && !document.body.classList.contains('pwmode'))));
  await G.close();
  const V = await (await pwc(cr.newContext())).newPage(); await V.goto(BASE);
  const voice = await V.evaluate(async () => { const f = document.createElement('iframe'); document.body.appendChild(f); f.srcdoc = dcDoc({names: ['A', 'B'], start: 501, legs: 1, dout: true, key: 'dc|v|' + Date.now()}, 't'); await new Promise(r => setTimeout(r, 1200)); const w = f.contentWindow; return {api: !!w.speechSynthesis, call: w.document.getElementById('call').checked, test: !!w.document.getElementById('vtest')}; });
  ok('Sprachausgabe vorhanden, Ansage an, Test-Knopf da', voice.api && voice.call && voice.test, JSON.stringify(voice));

  ok('Keine Skriptfehler', errs.length === 0, errs.slice(0, 3).join(' | '));

  await host.evaluate(() => { Object.keys(SES).forEach(removeBoard); rclear(S.bk); }); await sleep(800);
  await cr.close(); await wk.close(); if (srv) srv.kill();
  console.log(`\n${R.length - fails}/${R.length} Tests bestanden` + (fails ? `, ${fails} fehlgeschlagen` : ''));
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
