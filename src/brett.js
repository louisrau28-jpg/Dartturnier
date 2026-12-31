/* Dartboard mit Treffern: zeichnen und auswerten. Steckt in der Turnierseite und im Dartcounter.
   Ein Trefferbild ist ein Text: je Dart 4 Zeichen, | trennt die Aufnahmen, ! davor heißt: Rest höchstens 170, es ging schon ums Auschecken. Von der Kamera: Stelle ab Bull-Mitte, rechts und oben positiv,
   in halben Millimetern (x und y je 2 Zeichen zur Basis 36, +648). Von Hand getippt: ~ und das Feld, z. B. ~T20, ~S05, ~D25 (Vollbull), ~M00 (daneben). */
const BRN = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
const brFeld = (x, y) => { const r = Math.hypot(x, y); return r <= 6.35 ? 'D25' : r <= 15.9 ? 'S25' : r > 170 ? 'M0' : (r >= 99 && r <= 107 ? 'T' : r >= 162 ? 'D' : 'S') + BRN[Math.round(Math.atan2(x, y) * 10 / Math.PI + 20) % 20]; };
function brTok(k, q) { // Dart -> 4 Zeichen. k: T20, D16, S5, SB, DB, 0; q: [x, y] in mm, falls bekannt
  const F = k === 'DB' ? 'D25' : k === 'SB' ? 'S25' : k === '0' || k === '?' ? 'M0' : k; let b = null, m = 9;
  if (q) for (let i = -4; i < 5; i++) for (let j = -4; j < 5; j++) { // beim Runden nicht über den Draht ins Nachbarfeld rutschen
    const x = Math.round(q[0] * 2) + i, y = Math.round(q[1] * 2) + j, w = Math.hypot(x / 2 - q[0], y / 2 - q[1]); if (w < m && Math.max(Math.abs(x), Math.abs(y)) < 648 && brFeld(x / 2, y / 2) === F) { m = w; b = [x, y]; } }
  return b ? b.map(v => (v + 648).toString(36).padStart(2, '0')).join('') : '~' + F[0] + F.slice(1).padStart(2, '0');
}
const brRead = x => String(x || '').split('|').map(v => { const a = (v.replace('!', '').match(/.{4}/g) || []).map(t => { if (t[0] === '~') return {f: t[1] + +t.slice(2)}; const [x, y] = [t.slice(0, 2), t.slice(2)].map(s => (parseInt(s, 36) - 648) / 2); return {x, y, f: brFeld(x, y)}; }); a.co = v[0] === '!'; return a; });
const brP = f => ({S: 1, D: 2, T: 3, M: 0})[f[0]] * f.slice(1); // Punkte eines Feldes
const brOk = x => typeof x === 'string' && /^!?(?:\w{4}|~[SDTM]\d\d|\|!?)*$/.test(x) && /\w/.test(x); // kommt auch von anderen Geräten

function brInfo(x) { // Ohne die Würfe zum Auschecken, denn da wechselt das Ziel. mm: so weit liegen zwei Darts einer Aufnahme meistens auseinander, z/t: Darts auf die 20 und davon in der T20, dx/dy: Abweichung bei der T20
  const A = brRead(x), V = A.filter(v => !v.co), D = V.flat(), W = [], z = D.filter(d => /^[ST](20|1|5)$/.test(d.f) && (d.x == null || Math.hypot(d.x, d.y) > 55)), n = D.filter(d => d.x != null && Math.hypot(d.x, d.y - 103) < 50), av = k => n.reduce((s, d) => s + d[k], 0) / n.length;
  V.forEach(v => v.forEach((a, i) => { if (a.x != null) v.slice(i + 1).forEach(b => { if (b.x != null) W.push(Math.hypot(a.x - b.x, a.y - b.y)); }); })); W.sort((a, b) => a - b);
  return {D: A.flat(), n: A.flat().length, mm: W.length > 2 ? Math.round(W[W.length >> 1]) : 0, z: z.length, t: z.filter(d => d.f === 'T20').length, dx: n.length > 9 ? av('x') : 0, dy: n.length > 9 ? av('y') - 103 : 0};
}
function brTipp(i) { // „Auf die T20 meist 12 mm zu tief und 5 mm zu weit links“
  const a = [Math.abs(i.dy) >= 3 ? `${Math.round(Math.abs(i.dy))} mm zu ${i.dy < 0 ? 'tief' : 'hoch'}` : '', Math.abs(i.dx) >= 3 ? `${Math.round(Math.abs(i.dx))} mm zu weit ${i.dx < 0 ? 'links' : 'rechts'}` : ''].filter(Boolean);
  return a.length ? 'Auf die T20 im Schnitt ' + a.join(' und ') + '.' : '';
}

/* Zeichnen. voll: Farben wie an der Wand, sonst abgedunkelt, damit die Treffer leuchten. R: Ausschnitt in mm.
   f: Felder einfärben {T20: Farbe}. p: Punkte {x, y, r, c: Farbe, t: Nummer, o: Deckkraft} */
const BRC = {voll: ['#171715', '#ece6d8', '#c8202b', '#1f7a47', '#8f8a7c'], matt: ['#1b1b19', '#35342f', '#5f2529', '#1f4a36', '#57544b']};
function brBase(voll, f) {
  const [bl, cr, rd, gn, dr] = BRC[voll ? 'voll' : 'matt'], F = f || {}, P = (r, g) => { g *= Math.PI / 180; return (r * Math.sin(g)).toFixed(1) + ' ' + (-r * Math.cos(g)).toFixed(1); };
  let h = `<circle r="212" fill="#121210"/><g stroke="${dr}" stroke-width=".8">`;
  BRN.forEach((n, i) => { const g = i * 18 - 9, a = (u, o, c) => { h += `<path d="M${P(u, g)}L${P(o, g)}A${o} ${o} 0 0 1 ${P(o, g + 18)}L${P(u, g + 18)}A${u} ${u} 0 0 0 ${P(u, g)}Z" fill="${c}"/>`; };
    const s = F['S' + n] || (i % 2 ? cr : bl), k = i % 2 ? gn : rd; a(15.9, 99, s); a(99, 107, F['T' + n] || k); a(107, 162, s); a(162, 170, F['D' + n] || k); });
  h += `<circle r="15.9" fill="${F.S25 || gn}"/><circle r="6.35" fill="${F.D25 || rd}"/></g><g font-size="21" font-weight="700" text-anchor="middle" fill="${voll ? '#ece6d8' : '#aaa598'}">`;
  BRN.forEach((n, i) => { const g = i * Math.PI / 10; h += `<text x="${(190 * Math.sin(g)).toFixed(1)}" y="${(7.4 - 190 * Math.cos(g)).toFixed(1)}">${n}</text>`; });
  return h + '</g>';
}
const brDots = p => (p || []).map(q => { const w = Math.hypot(q.x, q.y); return w > 204 ? {...q, x: +(q.x * 204 / w).toFixed(1), y: +(q.y * 204 / w).toFixed(1)} : q; }).map(q => `<g transform="translate(${q.x} ${-q.y})"${q.o ? ` opacity="${q.o}"` : ''}><circle r="${q.r || 4}" fill="${q.c || '#f0bd4a'}" stroke="#0e0e0d" stroke-width="${((q.r || 4) * .22).toFixed(2)}"/>${q.t ? `<text y="${(q.r * .46).toFixed(1)}" text-anchor="middle" font-size="${(q.r * 1.3).toFixed(1)}" font-weight="800" fill="#0e0e0d">${q.t}</text>` : ''}</g>`).join('');
const brSVG = o => `<svg class="brett" viewBox="${[-1, -1, 2, 2].map(v => v * (o.R || 212)).join(' ')}" role="img" aria-label="${o.a || 'Treffer auf dem Dartboard'}">${brBase(o.voll, o.f)}<g>${brDots(o.p)}</g></svg>`;
function brBild(x, art) { // Trefferbild eines Spielers. art 'f': Felder nach Häufigkeit, sonst jeder Dart ein Punkt
  const D = brRead(x).flat(), P = D.filter(d => d.x != null);
  if (art !== 'f' && P.length) return brSVG({p: P.slice(-1500).map(d => ({x: d.x, y: d.y, r: P.length > 400 ? 2.6 : P.length > 120 ? 3.2 : 4.2, o: P.length > 120 ? .75 : 0}))});
  const n = {}; D.forEach(d => { n[d.f] = (n[d.f] || 0) + 1; }); delete n.M0; const m = Math.max(...Object.values(n), 1), C = ['#4d3a1c', '#7a5a22', '#a67a2b', '#cf9a3a', '#f0bd4a'];
  return brSVG({f: Object.fromEntries(Object.entries(n).map(([k, v]) => [k, C[Math.min(4, Math.ceil(v / m * 5) - 1)]]))});
}
function brKarte(name, x, art, fun) { // Trefferbild mit Namen und den wichtigsten Zahlen. name ist schon sicher (esc). fun: wechselnde Ziele, da sagen Streuung und T20 nichts aus
  const i = brInfo(x), z = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`, n = c => i.D.filter(d => d.f[0] === c && d.f !== 'D25').length, tp = fun ? '' : brTipp(i);
  return `<figure class="brk"><figcaption>${name}</figcaption>${brBild(x, art)}<div class="brz">${fun ? z(n('T'), 'Triple') + z(n('D'), 'Double') : z(i.mm ? i.mm + ' mm' : '–', 'Streuung') + z(i.z ? Math.round(i.t / i.z * 100) + ' %' : '–', 'T20 getroffen')}${z(i.n, i.n === 1 ? 'Dart' : 'Darts')}</div>${tp ? `<p>${tp}</p>` : ''}</figure>`;
}
const BRERKL = 'Streuung: So weit liegen zwei Darts einer Aufnahme meistens auseinander, je kleiner, desto genauer. T20 getroffen: Anteil der Darts auf die 20, die im Triple landen. Beides zählt nur, solange mehr als 170 Rest sind.';
