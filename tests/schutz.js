// Passwortschutz (functions/_middleware.js) gegen eine laufende Cloudflare-Testumgebung prüfen.
// Aufruf: node schutz.js <Adresse> <Testpasswort> [Bilderordner]
const {chromium} = require('playwright');
const [,, BASE, PW, OUT] = process.argv;
(async () => {
  let f = 0; const ok = (n, c, i = '') => { console.log((c ? '  ✓ ' : '  ✗ ') + n + (i !== '' ? '  (' + i + ')' : '')); if (!c) f++; };
  const get = (p, o = {}) => fetch(BASE + p, {redirect: 'manual', ...o});
  for (const p of ['/', '/index.html', '/index', '/sw.js', '/src/app.js', '/functions/_middleware.js', '/URKUNDE', '/urkunde/../index.html', '//urkunde', '/%69ndex.html', '/urkunde/x', '/urkunde%2f..%2findex.html', '/gibtsnicht']) {
    const r = await get(p), t = await r.text(); ok('gesperrt ohne Anmeldung: ' + p, !/firebase|initBoard|LOGO_DEF/.test(t) && r.status !== 200, r.status); }
  for (const p of ['/urkunde', '/manifest.webmanifest', '/icon-192.png']) ok('offen: ' + p, (await get(p)).status === 200);
  ok('offene Seite enthält keine Datenbank-Adresse', !/firebase/i.test(await (await get('/urkunde')).text()));
  for (const c of ['cvjm_ok=1', 'cvjm_auth=9999999999999.' + 'a'.repeat(64), 'cvjm_auth=1.' + 'a'.repeat(64)]) ok('gefälschtes Cookie abgelehnt', (await get('/', {headers: {Cookie: c}})).status === 401, c.slice(0, 30));
  const post = (pw, h) => { const d = new FormData(); d.set('pw', pw); return get('/anmelden', {method: 'POST', body: d, headers: h}); };
  ok('falsches Passwort abgelehnt', (await post('falsch-falsch', {Origin: BASE})).status === 401);
  ok('fremde Seite darf nicht anmelden', (await post(PW, {Origin: 'https://example.com'})).status === 403);
  const good = await post(PW, {Origin: BASE}), sc = good.headers.getSetCookie();
  ok('richtiges Passwort: Cookie gesetzt', good.status === 204 && /HttpOnly/.test(sc[0]) && sc.every(x => /Secure/.test(x)));
  const ck = sc[0].split(';')[0];
  ok('Ablaufdatum im Cookie nicht fälschbar', (await get('/', {headers: {Cookie: ck.replace(/=(\d+)/, (m, n) => '=' + (+n + 1e9))}})).status === 401);
  ok('angemeldet: Seite kommt', (await get('/', {headers: {Cookie: ck}})).status === 200);
  const b = await chromium.launch(), x = await b.newContext({viewport: {width: 1180, height: 820}}), p = await x.newPage();
  await x.route('**firebasedatabase**', r => r.abort());
  p.on('pageerror', e => { console.log('PAGEERR', e.message); f++; });
  await p.goto(BASE + '/'); if (OUT) await p.screenshot({path: OUT + '/anmeldung.png'});
  await p.fill('#pw', 'falsch'); await p.click('#b'); await p.waitForFunction(() => /Falsches/.test(document.getElementById('err').textContent)); ok('Browser: Fehlermeldung', true);
  await p.fill('#pw', PW); await p.click('#b'); await p.locator('button', {hasText: 'Dartturnier'}).first().waitFor();
  ok('Browser: nur einmal Passwort, Startseite da', await p.evaluate(() => !document.getElementById('pwgate')));
  const url = await p.evaluate(() => urkURL({t: 'Testturnier', n: 'Jörg Weiß', pl: 2, a: 55.5, m: 1, h: 100, l: 18, d: '1.1.2026', x: 1}));
  const ph = await (await b.newContext({viewport: {width: 390, height: 844}})).newPage(); ph.on('pageerror', e => { console.log('URKERR', e.message); f++; });
  await ph.goto(url); await ph.waitForSelector('#urkv img'); ok('Handy ohne Passwort: Urkunde da', await ph.evaluate(() => /Jörg Weiß/.test(document.body.innerText)), new URL(ph.url()).pathname);
  if (OUT) await ph.screenshot({path: OUT + '/urkunde_handy.png'});
  const ip = await (await b.newContext()).newPage(); await ip.goto(BASE + '/#board'); await ip.fill('#pw', PW); await ip.click('#b'); await ip.waitForFunction(() => typeof BOARD !== 'undefined' && BOARD);
  ok('iPad: nach Anmeldung direkt als Scheibe', true);
  await b.close(); console.log(f ? f + ' FEHLER' : 'Alles OK'); process.exit(f ? 1 : 0);
})().catch(e => { console.log('FEHLER', e.message); process.exit(1); });
