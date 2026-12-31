const DC_HTML = /*@string dartcounter.html*/;
const KEY = 'dartturnier-v2';
const DEF = () => ({players: [], phase: 'setup', name: '', pw: 2, lko: 8, mst: {}, mavg: {}, tb: {}, seq: [], room: '', sgs: {}, sel: [], sf: {start: 501, dout: true, legs: 2}, wd: [], wd0: [], mode: 'groups', manual: false, tid: 0, dc: {start: 501, lg: 2, lk: 3, lf: 3, dout: true}, lgames: 2, gsize: 5, assign: 'random', am: {}, ag: 0, adv: 2, fill: true, groups: [], fx: [], lucky: [], gres: {}, order: [], kres: {}, emo: {}, rk: ['s', 'd', 'avg'], rkko: ['avg', 's', 'd'], tie: 'stechen', semi3: false});
let S = DEF();
const SPORTS = {
  dart: {icon: '🎯', name: 'Dartturnier', desc: 'Einzelspiele, Training, Online-Duelle und ganze Turniere, mit automatischer Erkennung und Statistik.', unit: 'Legs', counter: true, draw: false, pw: 2},
  fussball: {icon: '⚽', name: 'Fußballturnier', desc: 'Gruppenphase mit Unentschieden, danach KO-Runde.', unit: 'Tore', counter: false, draw: true, pw: 3},
  tischtennis: {icon: '🏓', name: 'Tischtennisturnier', desc: 'Gruppen und KO-Runde, Ergebnis in Sätzen.', unit: 'Sätze', counter: false, draw: false, pw: 2},
  volleyball: {icon: '🏐', name: 'Volleyballturnier', desc: 'Gruppen und KO-Runde, Ergebnis in Sätzen.', unit: 'Sätze', counter: false, draw: false, pw: 2},
  kicker: {icon: '🥅', name: 'Tischkickerturnier', desc: 'Gruppen und KO-Runde, Ergebnis in Toren.', unit: 'Tore', counter: false, draw: false, pw: 2},
  other: {icon: '🏆', name: 'Anderes Turnier', desc: 'Für jedes andere Spiel. Ergebnis in Punkten.', unit: 'Punkte', counter: false, draw: false, pw: 2}
};
let H = {view: 'hub', sport: 'dart'};
const SP = () => SPORTS[H.sport];
const keyOf = sp => sp === 'dart' ? 'dartturnier-v2' : 'cvjm-v1-' + sp;
function mig(x) { if (x.phase === 'single') { x.phase = 'setup'; H.tab = 'play'; } if (x.mode === 'free' || x.mode === 'duel') x.mode = 'groups'; return x; } // früher war der Trainingsmodus eine eigene Turnierphase
function loadS(sp) {
  let x = DEF(), t = null;
  try { t = localStorage.getItem(keyOf(sp)); if (t) x = Object.assign(x, JSON.parse(t)); } catch (e) {}
  if (!t) x.pw = SPORTS[sp].pw;
  mig(x);
  x.dc = Object.assign(DEF().dc, x.dc); return x;
}
function openSport(sp) { closeDC(true); H = {view: 'sport', sport: sp}; S = loadS(sp); restoreSes(); render(); SY.dirty = true; syncRun(); lobOpen(); }
function goHub() { closeDC(true); H.view = 'hub'; render(); }
function peek(sp) {
  try { const t = localStorage.getItem(keyOf(sp)); if (t) { const x = JSON.parse(t); if (x.players && x.players.length) return (x.name ? x.name + ': ' : '') + ({setup: 'Spieler eingetragen', assign: 'Einteilung läuft', groups: 'Vorrunde läuft', ko: 'KO-Runde läuft', single: 'Spieler eingetragen'}[x.phase] || ''); } } catch (e) {}
  return 'Neues Turnier starten';
}
function drawHub() {
  $('hubgrid').innerHTML = Object.entries(SPORTS).map(([k, v]) => {
    const st = peek(k), run = st !== 'Neues Turnier starten', d = k === 'dart';
    return `<button class="hcard" data-sp="${k}">${d ? `<span class="hb" aria-hidden="true">${boardSVG()}</span>` : ''}<b>${d ? 'Darts' : v.name}</b><small>${v.desc}</small>${run || !d ? `<em class="${run ? 'run' : ''}">${esc(st)}</em>` : ''}<span class="go" aria-hidden="true">Öffnen</span></button>`;
  }).join('');
}
try { const t = localStorage.getItem(KEY); if (t) S = Object.assign(S, JSON.parse(t)); } catch (e) {}
S.dc = Object.assign(DEF().dc, S.dc);
const save = () => { try { localStorage.setItem(keyOf(H.sport), JSON.stringify(S)); } catch (e) {} cloudSave(); };
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/*@include urk.js*/
const ok = r => r && Number.isInteger(r.a) && Number.isInteger(r.b) && r.a !== r.b;
const tie = r => r && Number.isInteger(r.a) && r.a === r.b;
const winOf = r => ok(r) ? (r.a > r.b ? 'a' : 'b') : null;
const pairs = n => { const p = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) p.push([i, j]); return p; };
const sizeFor = n => { let s = 2; while (s < n) s *= 2; return s; };
const sizes = n => { const g = Math.ceil(n / S.gsize), b = Math.floor(n / g), x = n % g; return Array.from({length: g}, (_, i) => b + (i < x ? 1 : 0)); };
function seeding(n) { let s = [1, 2]; while (s.length < n) { const m = s.length * 2 + 1; s = s.flatMap(x => [x, m - x]); } return s; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }

const inp = (t, key, s, r) => `<input class="leg${tie(r) && !(t === 'g' && SP().draw) ? ' warn' : ''}" type="number" min="0" inputmode="numeric" data-t="${t}" data-key="${key}" data-s="${s}" data-id="${t}${key}${s}" value="${r && r[s] != null ? r[s] : ''}" aria-label="${SP().unit}"${S.manual || !SP().counter ? '' : ' readonly placeholder="–" title="Spiel mit dem Dartcounter starten"'}>`;

// ---------- Phase 1: Gruppen oder Jeder gegen 3 ----------
const lg = () => S.mode === 'league';
const fixes = gi => lg() ? S.fx : pairs(S.groups[gi].length);
const act = gi => S.groups[gi].filter(n => !gone(n)).length;
const qc = gi => lg() ? Math.min(S.lko, act(0)) : Math.min(S.adv, act(gi));

// Zufällige Paarungen: jeder Spieler bekommt (möglichst) genau 3 verschiedene Gegner
function fixtures(n) {
  const T = Math.min(S.lgames, n - 1), key = (a, b) => a < b ? a + ',' + b : b + ',' + a;
  // 2 Spiele pro Spieler: zufälliger Ring, jeder spielt gegen seine beiden Nachbarn (klappt bei jeder Spielerzahl)
  if (T === 2 && n >= 3) { const p = shuffle([...Array(n).keys()]); return p.map((x, i) => [x, p[(i + 1) % n]]); }
  let best = [], bd = 1e9;
  for (let t = 0; t < 600 && bd > (n * T) % 2; t++) {
    const deg = Array(n).fill(0), E = [], has = new Set(), dead = new Set();
    for (;;) {
      const open = shuffle([...Array(n).keys()]).filter(i => deg[i] < T && !dead.has(i)).sort((a, b) => deg[a] - deg[b]);
      if (!open.length) break;
      const a = open[0], c = open.slice(1).filter(b => !has.has(key(a, b)));
      if (!c.length) { dead.add(a); continue; }
      const b = c[Math.random() * c.length | 0];
      has.add(key(a, b)); E.push([a, b]); deg[a]++; deg[b]++;
    }
    const d = deg.reduce((x, v) => x + T - v, 0);
    if (d < bd) { bd = d; best = E; }
  }
  return best;
}

// ---------- Rangfolge: Kriterien frei einstellbar (Einstellungen › Platzierung) ----------
const RKC = {s: ['Siege', x => x.s], d: ['Legdifferenz', x => x.d], avg: ['Schnitt (Ø)', x => Math.round((x.avg || 0) * 100)], lf: ['Gewonnene Legs', x => x.lf], gp: ['Gruppenplatz', x => -(x.gp || 0)]};
const rkList = () => (Array.isArray(S.rk) ? S.rk : ['s', 'd', 'avg']).filter(k => RKC[k]);
const rkKO = () => (Array.isArray(S.rkko) ? S.rkko : ['avg', 's', 'd']).filter(k => RKC[k]);
function rkCmp(a, b, pts, L) { // <0: a vor b; 0: völliger Gleichstand
  if (pts && b.pts !== a.pts) return b.pts - a.pts;
  for (const k of L || rkList()) { const f = RKC[k][1], v = f(b) - f(a); if (v) return v; }
  return 0;
}
function table(gi) {
  const MA = mstAll();
  const st = S.groups[gi].map(n => ({n, tt: 0, tn: 0, sp: 0, s: 0, u: 0, nl: 0, lf: 0, la: 0, pts: 0}));
  fixes(gi).forEach(([i, j]) => {
    const r = S.gres[gi + ':' + i + ':' + j]; if (!okG(r)) { const ga = gone(st[i].n), gb = gone(st[j].n); if (ga !== gb) { const w = st[ga ? j : i], l = st[ga ? i : j]; w.sp++; l.sp++; w.s++; l.nl++; w.pts += S.pw; } return; }
    const a = st[i], b = st[j];
    a.sp++; b.sp++; a.lf += r.a; a.la += r.b; b.lf += r.b; b.la += r.a;
    if (r.a > r.b) { a.s++; b.nl++; a.pts += S.pw; } else if (r.a < r.b) { b.s++; a.nl++; b.pts += S.pw; } else { a.u++; b.u++; a.pts += dp(); b.pts += dp(); }
  });
  fixes(gi).forEach(([i, j]) => { // Schnitt aus den Dartcounter-Spielen
    const m = MA['g:' + gi + ':' + i + ':' + j];
    if (m) { st[i].tt += m.st[0].t; st[i].tn += m.st[0].n; st[j].tt += m.st[1].t; st[j].tn += m.st[1].n; }
  });
  st.forEach(x => {
    x.d = x.lf - x.la; x.calc = x.tn ? x.tt / x.tn : 0; x.mav = S.mavg[x.n] > 0 ? S.mavg[x.n] : 0; x.avg = x.mav || x.calc;
    x.str = x.pts * 1e6 + (x.d + 500) * 1e3 + x.lf + x.avg / 1000 + (S.tb[x.n] ? 1e-6 : 0);
  });
  st.sort((x, y) => (gone(x.n) - gone(y.n)) || rkCmp(x, y, true) || (!!S.tb[y.n] - !!S.tb[x.n]) || x.n.localeCompare(y.n));
  st.forEach((x, i) => { const p = st[i - 1]; x.pl = p && !gone(x.n) && !gone(p.n) && !rkCmp(x, p, true) && !!S.tb[x.n] === !!S.tb[p.n] ? p.pl : i + 1; });
  return st;
}

function liveOn(id) { // läuft das Spiel gerade? Dann wo
  if (typeof DCW === 'undefined') return '';
  const w = DCW.find(x => x.id === id && x.win && !x.win.closed && !x.done); if (w) return 'Fenster';
  const b = Object.values(SES).find(x => x.st === 'run' && x.mi && x.mi.id === id); return b ? b.name : '';
}
function groupHTML(gi) {
  const st = table(gi), q = qc(gi), dw = SP().draw;
  let tn = '';
  const allDone = fixes(gi).every(([i, j]) => okG(S.gres[gi + ':' + i + ':' + j]) || gone(S.groups[gi][i]) || gone(S.groups[gi][j]));
  if (q > 0 && q < act(gi) && allDone) { // Gleichstand erst melden, wenn die Gruppe fertig ist
    const a = st[q - 1], b = st[q];
    if (a.pl === b.pl)
      tn = `<div class="tie">Gleichstand auf Platz ${a.pl}: ${esc(a.n)} und ${esc(b.n)} sind bei Punkten und ${rkList().map(k => RKC[k][0]).join(', ')} genau gleich, aber nur einer kommt weiter. ${S.tie === 'los' ? 'Beim Start der KO-Runde entscheidet das Los.' : 'Ein Stechen muss entscheiden.'}<br>Stechen gewonnen: <button data-tb="${esc(a.n)}" data-o="${esc(b.n)}">${esc(a.n)}</button><button data-tb="${esc(b.n)}" data-o="${esc(a.n)}">${esc(b.n)}</button></div>`;
  }
  const tbl = `<table><thead><tr><th>#</th><th>Spieler</th><th title="Spiele">Sp</th><th title="Siege">S</th>${dw ? '<th title="Unentschieden">U</th>' : ''}<th title="Niederlagen">N</th><th>${esc(SP().unit)}</th><th title="Differenz">Diff</th>${SP().counter ? '<th title="Schnitt pro Aufnahme (3 Darts). Entscheidet bei Gleichstand.">Ø</th>' : ''}<th title="Punkte">Pkt</th></tr></thead><tbody>${st.map((x, i) =>
    `<tr class="${i < q ? 'q' : ''}${gone(x.n) ? ' out' : ''}"><td>${x.pl}</td><td>${esc(x.n)}</td><td>${x.sp}</td><td>${x.s}</td>${dw ? `<td>${x.u}</td>` : ''}<td>${x.nl}</td><td>${x.lf}:${x.la}</td><td>${x.d > 0 ? '+' : ''}${x.d}</td>${avgCell(x)}<td><b>${x.pts}</b></td></tr>`).join('')}</tbody></table>`;
  let last = -1;
  const ms = fixes(gi).map(([i, j, rd]) => {
    const k = gi + ':' + i + ':' + j, r = S.gres[k], pl = S.groups[gi];
    const h = lg() && rd !== last ? (last = rd, `<div class="rd">Runde ${rd + 1}</div>`) : '';
    const dn = okG(r), w = dn ? winOf(r) : null, lv = liveOn('g:' + k), fresh = dn && PREVDONE && !PREVDONE.has(k);
    return h + `<div class="gm${dn ? ' done' : ''}${lv ? ' live' : ''}${fresh ? ' fresh' : ''}"${lv ? ` title="läuft: ${esc(lv)}"` : ''}><span class="n1${gone(pl[i]) ? ' gone' : ''}${w === 'a' ? ' w' : ''}">${lv ? dot('on') : ''}${esc(pl[i])}</span>${inp('g', k, 'a', r)}<b>:</b>${inp('g', k, 'b', r)}<span class="${gone(pl[j]) ? 'gone' : ''}${w === 'b' ? ' w' : ''}">${esc(pl[j])}</span></div>`;
  }).join('');
  return `<div class="gcard"><h3>${lg() ? 'Tabelle und Spiele' : 'Gruppe ' + String.fromCharCode(65 + gi)}${SP().counter ? `<span class="fm">${fmt('v')}</span>` : ''}</h3><div>${tbl}${tn}</div><div class="gms">${ms}</div></div>`;
}

function startGroups() {
  const p = S.assign === 'random' ? shuffle(S.players) : S.players.slice();
  if (lg()) {
    S.groups = [p];
    const used = [];
    S.fx = fixtures(p.length).map(([a, b]) => {
      let r = 0; while (used[r] && (used[r].has(a) || used[r].has(b))) r++;
      (used[r] = used[r] || new Set()).add(a).add(b);
      return [Math.min(a, b), Math.max(a, b), r];
    }).sort((x, y) => x[2] - y[2]);
  } else {
    const g = Math.ceil(p.length / S.gsize);
    S.groups = Array.from({length: g}, () => []);
    p.forEach((n, i) => S.groups[i % g].push(n));
  }
  freeBoards(); S.gres = {}; S.kres = {}; S.mst = {}; S.mavg = {}; S.tb = {}; S.wd = []; S.seq = []; S.tid = Date.now(); S.simu = 0; S.phase = 'groups'; save(); render();
}

// ---------- KO-Phase ----------
function openTies() { // Gleichstand genau an der Weiterkommen-Grenze
  const out = [];
  (S.groups || []).forEach((pl, gi) => { const q = qc(gi); if (q <= 0 || q >= act(gi)) return; const st = table(gi); if (st[q - 1].pl === st[q].pl) out.push(st.filter(x => x.pl === st[q].pl).map(x => x.n)); });
  return out;
}
function startKO() {
  for (let k = 0, t; k < 20 && (t = openTies()).length; k++) t.forEach(ns => { if (S.tie !== 'los') return; const w = ns[Math.floor(Math.random() * ns.length)]; ns.forEach(n => delete S.tb[n]); S.tb[w] = 1; });
  if (openTies().length) { alert('Es gibt noch einen Gleichstand an der Weiterkommen-Grenze. Bitte zuerst das Stechen eintragen.'); render(); return; }
  const q = [];
  S.groups.forEach((pl, gi) => table(gi).slice(0, qc(gi)).forEach((x, i) => q.push({n: x.n, g: lg() ? i : gi, rank: i, str: x.str})));
  const size = sizeFor(q.length), seeds = seeding(size);
  S.lucky = [];
  if (!lg() && S.fill && size > q.length) { // freie Plätze: beste Nichtqualifizierte rücken nach
    const c = [];
    S.groups.forEach((pl, gi) => table(gi).slice(qc(gi)).filter(x => !gone(x.n)).forEach((x, i) => c.push({n: x.n, g: gi, rank: qc(gi) + i, str: x.str})));
    c.sort((a, b) => a.rank - b.rank || b.str - a.str).slice(0, size - q.length).forEach(x => { q.push(x); S.lucky.push(x.n); });
  }
  let best = null, bc = 1e9;
  // Bestplatzierte zuerst setzen; Gruppenkollisionen in Runde 1 möglichst vermeiden
  for (let t = 0; t < 300 && bc > 0; t++) {
    const arr = q.map(x => ({x, k: x.rank * 1e9 + (t ? Math.random() * 1e8 : -x.str)})).sort((a, b) => a.k - b.k).map(o => o.x);
    const o = seeds.map(s => arr[s - 1] || null);
    let c = 0; for (let i = 0; i < size; i += 2) if (o[i] && o[i + 1] && o[i].g === o[i + 1].g) c++;
    if (c < bc) { bc = c; best = o; }
  }
  freeBoards(); S.order = best.map(x => x ? x.n : null); S.kres = {}; dropK(); S.wd0 = S.wd.slice(); S.seq = []; S.tid = Date.now(); S.phase = 'ko'; save(); render();
}

function compute() {
  const size = S.order.length, R = Math.log2(size), rounds = [];
  let cur = [];
  for (let i = 0; i < size / 2; i++) {
    const a = S.order[2 * i], b = S.order[2 * i + 1], bye = a === null || b === null;
    cur.push({a, b, bye, w: bye ? (a === null ? 'b' : 'a') : winOf(S.kres['0-' + i]) || aw(a, b)});
  }
  rounds.push(cur);
  for (let r = 1; r < R; r++) {
    const prev = rounds[r - 1]; cur = [];
    for (let i = 0; i < prev.length / 2; i++) {
      const a = wn(prev[2 * i]), b = wn(prev[2 * i + 1]);
      cur.push({a, b, bye: false, w: a && b ? winOf(S.kres[r + '-' + i]) || aw(a, b) : null});
    }
    rounds.push(cur);
  }
  return rounds;
}
const wn = m => m.w ? (m.w === 'a' ? m.a : m.b) : null;
const roundName = (e, r) => ['Finale', 'Halbfinale', 'Viertelfinale', 'Achtelfinale'][e] || 'Runde ' + (r + 1);

const LIVE = {}; // laufende Spiele: Zwischenstand für den Live-Schnitt (nicht gespeichert)
let LIVET = 0;
function liveSet(id, p, st) { if (id[0] === 's' || S.mst[id] || (p || []).some(n => /^Dartbot \d+$/.test(n))) return; LIVE[id] = {p, st}; clearTimeout(LIVET); LIVET = setTimeout(() => { if (H.view === 'sport' && !OV && !MD) render(); else draw(); }, 250); }
const mstAll = () => { Object.keys(LIVE).forEach(k => { if (S.mst[k] || !pending().some(m => m.id === k)) delete LIVE[k]; }); return Object.assign({}, LIVE, S.mst); };
let KAV = null; // Turnier-Schnitt je Spieler für die KO-Ansicht
function row(m, side, r, i) {
  const n = m[side], win = m.w === side, lose = m.w && !win, key = r + '-' + i;
  const av = n && KAV && KAV[n] ? `<em class="kav" title="Schnitt im ganzen Turnier">Ø ${KAV[n].toFixed(1)}</em>` : '';
  return `<div class="p${win ? ' win' : ''}${lose ? ' lose' : ''}${gone(n) ? ' gone' : ''}"><span>${n ? esc(n) : m.bye ? '<i>Freilos</i>' : '<i>offen</i>'}${av}</span>${m.a && m.b && !m.bye && (S.kres[key] || !(gone(m.a) || gone(m.b))) ? inp('k', key, side, S.kres[key]) : ''}</div>`;
}

// ---------- Anzeige ----------
function draw() {
  const tab = TAB(), tr = tab === 'tour';
  $('start').hidden = tab !== 'home'; $('single').hidden = tab !== 'play'; $('online').hidden = tab !== 'online';
  $('assign-sec').hidden = !tr || S.phase !== 'assign'; $('setup').hidden = !tr || S.phase !== 'setup'; $('groups').hidden = !tr || S.phase !== 'groups'; $('tour').hidden = !tr || S.phase !== 'ko';
  if (tab === 'home') { drawStart(); return; } if (tab === 'play') { drawSingle(); return; } if (tab === 'online') { drawOnline(); return; }
  if (S.phase === 'setup') {
    const n = S.players.length, T = Math.min(S.lgames, n - 1), sz = sizes(Math.max(n, 1));
    $('adv').value = S.adv; $('fill').checked = S.fill; $('gsize').value = S.gsize; $('assign').value = S.assign; drawDcRows(); $('dcopts').hidden = !SP().counter; $('tn').value = S.name; $('pw').value = S.pw; $('lko').value = S.lko;
    document.querySelector('input[name=mode][value=' + S.mode + ']').checked = true;
    $('gopts').hidden = lg(); $('mixl').hidden = lg(); $('lopts').hidden = !lg(); $('lgames').value = S.lgames;
    $('go').textContent = lg() ? 'Spiele auslosen' : S.assign === 'manual' ? 'Gruppen einteilen' : 'Gruppenphase starten';
    $('pcount').textContent = n; $('chips').innerHTML = S.players.map((p, i) => `<li>${esc(p)}<button data-i="${i}" aria-label="${esc(p)} entfernen">×</button></li>`).join('');
    $('go').disabled = n < 3; $('clear').hidden = n === 0;
    let t;
    if (n < 3) t = n + ' Spieler eingetragen. Mindestens 3 werden gebraucht.';
    else if (lg()) t = `${n} Spieler. Jeder spielt gegen ${T} zufällige Gegner (${Math.floor(n * T / 2)} Spiele). Die besten ${Math.min(S.lko, n)} kommen in die KO-Phase.` + ((n * T) % 2 ? ' Bei ungerader Spielerzahl hat ein Spieler einen Gegner weniger.' : '');
    else {
      const qual = sz.reduce((a, x) => a + Math.min(S.adv, x), 0), gap = Math.min(sizeFor(qual) - qual, n - qual);
      t = `${n} Spieler ergeben ${sz.length} Gruppe(n) mit ${sz.join(', ')} Spielern. ${qual} Spieler kommen direkt in die KO-Phase.` + (S.fill && gap > 0 ? ` Die ${gap} freien Plätze füllen die besten Nichtqualifizierten auf.` : '');
    }
    $('info').textContent = t;
  } else if (S.phase === 'assign') {
    const g = S.ag, cap = S.gsize, L = i => String.fromCharCode(65 + i);
    const opts = p => `<option value="-1"${S.am[p] < 0 ? ' selected' : ''}>nicht eingeteilt</option>` + Array.from({length: g}, (_, i) => `<option value="${i}"${S.am[p] === i ? ' selected' : ''}>Gruppe ${L(i)}</option>`).join('');
    const card = (i, title) => {
      const m = S.players.map((p, pi) => [p, pi]).filter(([p]) => S.am[p] === i), over = i >= 0 && m.length > cap;
      return `<div class="gcard"><h3 class="${over ? 'over' : ''}">${title} (${m.length}${i >= 0 ? '/' + cap : ''})${over ? ' – zu viele' : ''}</h3><div class="gms">${m.map(([p, pi]) => `<div class="am"><span>${esc(p)}</span><select data-pi="${pi}" data-id="a${pi}" aria-label="Gruppe für ${esc(p)}">${opts(p)}</select></div>`).join('') || '<i>leer</i>'}</div></div>`;
    };
    $('awrap').innerHTML = card(-1, 'Noch nicht eingeteilt') + Array.from({length: g}, (_, i) => card(i, 'Gruppe ' + L(i))).join('');
    const cnt = Array.from({length: g}, (_, i) => S.players.filter(p => S.am[p] === i).length), free = S.players.filter(p => S.am[p] < 0).length;
    const big = cnt.findIndex(x => x > cap), small = cnt.findIndex(x => x < 2);
    const msg = free ? `Noch ${free} Spieler nicht eingeteilt.` : big >= 0 ? `Gruppe ${L(big)} hat mehr als ${cap} Spieler.` : small >= 0 ? `Gruppe ${L(small)} braucht mindestens 2 Spieler.` : '';
    $('astart').disabled = !!msg; $('ahint').textContent = msg || 'Alles bereit.';
    $('ainfo').textContent = `${g} Gruppen mit höchstens ${cap} Spielern. Wähle bei jedem Spieler die Gruppe aus.`;
  } else if (S.phase === 'groups') {
    $('gwrap').className = 'groups' + (lg() ? ' league' : '');
    $('gwrap').innerHTML = S.groups.map((_, i) => groupHTML(i)).join('');
    let tot = 0, dn = 0;
    S.groups.forEach((pl, gi) => fixes(gi).forEach(([i, j]) => { tot++; if (okG(S.gres[gi + ':' + i + ':' + j]) || gone(pl[i]) || gone(pl[j])) dn++; }));
    $('gback').textContent = !lg() && S.assign === 'manual' ? 'Zurück zur Einteilung' : 'Zurück zur Spielerliste';
    const ties = dn < tot ? [] : openTies(), tblk = ties.length && S.tie !== 'los';
    $('kostart').disabled = dn < tot || tblk;
    $('kohint').textContent = dn < tot ? `Noch ${tot - dn} von ${tot} Spielen offen.` : tblk ? `Stechen nötig: ${ties.map(t => t.join(' / ')).join(', ')}.` : ties.length ? 'Alle Spiele sind eingetragen. Gleichstand wird beim Start ausgelost.' : 'Alle Spiele sind eingetragen.';
    $('ginfo').textContent = (lg() ? `Die besten ${qc(0)} der Tabelle kommen weiter` : `Die besten ${S.adv} jeder Gruppe kommen weiter`) + ' (grün). Sortierung: Punkte (' + S.pw + ' pro Sieg' + (SP().draw ? ', Unentschieden ' + dp() : '') + '), ' + rkList().map(k => RKC[k][0]).join(', ') + ', bei völligem Gleichstand gleicher Platz (' + (S.tie === 'los' ? 'Los' : 'Stechen') + ' an der Weiterkommen-Grenze).' + (SP().counter ? ' Tippe auf ein Ergebnisfeld, um das Spiel mit dem Dartcounter zu spielen.' : '');
  } else {
    const rounds = compute(), R = rounds.length;
    KAV = null; if (SP().counter) { const T = ptotals(); KAV = {}; Object.values(T).forEach(t => { if (t.avg) KAV[t.n] = t.avg; }); }
    $('lucky').textContent = S.lucky && S.lucky.length ? 'Nachrücker (beste Nichtqualifizierte): ' + S.lucky.join(', ') + '.' : '';
    const mir = R >= 3; // ab 8 Plätzen: gespiegelter Baum (links/rechts, Finale in der Mitte) über die ganze Breite
    const col = (r, from, to, side) => { const ms = rounds[r];
      return `<div class="col${side ? ' ' + side : ''}"><h3>${roundName(R - 1 - r, r)}</h3>${SP().counter ? `<div class="cf">${fmt(['f', 'h', 'q', 'a'][Math.min(3, R - 1 - r)])}</div>` : ''}<div class="slots">${ms.slice(from, to).map((m, k) => { const i = from + k;
        const cls = r === R - 1 ? (mir ? ' fin' : r > 0 ? ' in' : '') : side === 'cr' ? (r > 0 ? ' rin' : '') + (mir && r === R - 2 ? ' rout' : i % 2 ? ' rbot' : ' rtop') : (r > 0 ? ' in' : '') + (mir && r === R - 2 ? ' out' : i % 2 ? ' bot' : ' top');
        return `<div class="slot${cls}"><div class="match${m.bye ? ' bye' : ''}${!m.bye && winOf(S.kres[r + '-' + i]) && PREVK && !PREVK.has(r + '-' + i) ? ' fresh' : ''}">${row(m, 'a', r, i)}${row(m, 'b', r, i)}</div></div>`; }).join('')}</div></div>`; };
    $('bracket').className = 'bracket' + (mir ? ' mir' : '');
    $('bracket').innerHTML = mir
      ? rounds.slice(0, R - 1).map((ms, r) => col(r, 0, ms.length / 2, 'cl')).join('') + col(R - 1, 0, 1, 'cfin') + rounds.slice(0, R - 1).map((ms, r) => r).reverse().map(r => col(r, rounds[r].length / 2, rounds[r].length, 'cr')).join('')
      : rounds.map((ms, r) => col(r, 0, ms.length, '')).join('');
    const champ = wn(rounds[R - 1][0]);
    if (champ && S.cel !== S.tid && !S.simu) arcTour(); if (champ && S.cel !== S.tid && !SIM.quiet) { S.cel = S.tid; save(); setTimeout(() => finale(champ), 600); }
    $('champ').innerHTML = champ ? `<div class="champ"><span style="flex:1 1 auto"><b>${esc(champ)}</b> gewinnt das Turnier</span> <button class="cerb" data-d="cer">Siegerehrung ▸</button><button class="cerb" data-d="eval">Auswertung mit QR-Code ▸</button><button class="cerb" data-d="endt">Turnier beenden</button></div>` : '';
  }
}

// Logo: Dartscheibe als SVG (Bristle-Board mit dünnen Drähten), dreht sich langsam
const markSVG = () => { // Zeichen der App: die Felder 5, 20 und 1 der Scheibe, drei Darts im Triple der 20 (180)
  const C = [50, 100], p = (r, d) => { const a = d * Math.PI / 180; return (C[0] + r * Math.sin(a)).toFixed(2) + ' ' + (C[1] - r * Math.cos(a)).toFixed(2); };
  const f = (a, b, d, c) => `<path fill="${c}" d="M${p(a, d - 9)}L${p(b, d - 9)}A${b} ${b} 0 0 1 ${p(b, d + 9)}L${p(a, d + 9)}A${a} ${a} 0 0 0 ${p(a, d - 9)}Z"/>`;
  return '<svg viewBox="0 0 100 100" aria-hidden="true">' + [[-18, '#d9cfb8', '#1f8a4c'], [0, '#0a0f0c', '#d3202a'], [18, '#d9cfb8', '#1f8a4c']].map(([d, a, b]) => f(14, 98, d, a) + f(50, 66, d, b) + f(86, 98, d, b)).join('')
    + `<path fill="#d3202a" d="M50 100L${p(14, -27)}A14 14 0 0 1 ${p(14, 27)}Z"/>` + [-5.6, 0, 5.6].map(d => { const [x, y] = p(58, d).split(' '); return `<circle cx="${x}" cy="${y}" r="2.7" fill="#fff"/>`; }).join('') + '</svg>';
};
$('logo').innerHTML = markSVG();
{ const bg = document.createElement('div'); bg.id = 'bgboard'; bg.setAttribute('aria-hidden', 'true'); bg.innerHTML = boardSVG(); document.body.prepend(bg); } // leichter Dartscheiben-Hintergrund
// ---------- Design: Schrift, Farben, Dartscheibe (pro Gerät gespeichert) ----------
const DZ = { // Schlüssel: [Überschrift, {Wert: [Beschriftung, CSS-Werte, Farbpunkt]}, Mindestbreite]
  tf: ['Schrift des Turniernamens', {oswald: ['Oswald', {tf: '"Oswald"', tk: .95}], bebas: ['Bebas Neue', {tf: '"Bebas Neue"', tk: 1.08}], anton: ['Anton', {tf: '"Anton"', tk: 0.95}], russo: ['Russo One', {tf: '"Russo One"', tk: 0.86}], racing: ['Racing', {tf: '"Racing Sans One"', tk: 0.98}], teko: ['Teko', {tf: '"Teko"', tk: 1.12}], marker: ['Kreide', {tf: '"Permanent Marker"', tk: 0.86}], comic: ['Comic', {tf: '"Bangers"', tk: 1.05}], orbit: ['Orbitron', {tf: '"Orbitron"', tk: .78}], army: ['Black Ops', {tf: '"Black Ops One"', tk: .88}], xmas: ['Weihnacht', {tf: '"Mountains of Christmas"', tk: 1.15}], oswald: ['Oswald', {tf: '"Oswald"', tk: 0.95}], source: ['Schlicht', {tf: '"Source Sans Pro"', tk: 0.9}]}, '130px'],
  ts: ['Größe des Turniernamens', {s: ['Klein', {ts: .9}], m: ['Normal', {ts: 1.15}], l: ['Groß', {ts: 1.4}]}],
  tu: ['Schreibweise', {gross: ['GROSS', {tu: 'uppercase'}], normal: ['Wie eingetippt', {tu: 'none'}]}],
  tc: ['Farbe des Turniernamens', {weiss: ['Weiß', {tc: '#fff'}, '#fff'], gold: ['Gold', {tc: '#f0bd4a'}, '#f0bd4a'], rot: ['Rot', {tc: '#ff4a4f'}, '#ff4a4f'], akzent: ['Akzent', {tc: 'var(--a4)'}, 'var(--a4)'], eigen: ['Eigene', {}, 'conic-gradient(red,#ff0,#0c0,#0cf,#00f,#f0f,red)']}, '100px'],
  ac: ['Akzentfarbe', {
    scheibe: ['Dartscheibe', {a1: '#0b4a2a', a2: '#0f6e3e', a3: '#1f9d5c', a4: '#8ccfa9', a5: '#d3eadd', ar: '31,157,92'}, '#0f6e3e'],
    blau: ['Blau', {a1: '#0a2f78', a2: '#1767ec', a3: '#2f7dff', a4: '#8fc1ff', a5: '#cfe0ff', ar: '47,125,255'}, '#1767ec'],
    rot: ['Rot', {a1: '#6d0a14', a2: '#cf1f2c', a3: '#ff4a55', a4: '#ffa3a8', a5: '#ffd9db', ar: '255,74,85'}, '#cf1f2c'],
    gruen: ['Grün', {a1: '#064a2a', a2: '#0b8646', a3: '#25c272', a4: '#8ce8b6', a5: '#d0f7e1', ar: '37,194,114'}, '#0b8646'],
    lila: ['Lila', {a1: '#35107a', a2: '#7a35e0', a3: '#9d63ff', a4: '#cdb0ff', a5: '#e8dcff', ar: '157,99,255'}, '#7a35e0'],
    orange: ['Orange', {a1: '#6e2c04', a2: '#c2540a', a3: '#ff8a3a', a4: '#ffc092', a5: '#ffe5d2', ar: '255,138,58'}, '#c2540a'],
    grau: ['Grau', {a1: '#2a2f38', a2: '#59616f', a3: '#98a2b3', a4: '#cfd6e2', a5: '#e6eaf1', ar: '152,162,179'}, '#59616f'],
    tuerkis: ['Türkis', {a1: '#04484e', a2: '#07838c', a3: '#1cc4d0', a4: '#8ceaf0', a5: '#d0f8fa', ar: '28,196,208'}, '#07838c'],
    pink: ['Pink', {a1: '#6d0a45', a2: '#cf2384', a3: '#ff58b2', a4: '#ffaad8', a5: '#ffdcef', ar: '255,88,178'}, '#cf2384'],
    gold: ['Gold', {a1: '#4f3806', a2: '#94690c', a3: '#e0ac34', a4: '#f6d88c', a5: '#fbedc6', ar: '224,172,52'}, '#c4901c'],
    eigen: ['Eigene', {}, 'conic-gradient(red,#ff0,#0c0,#0cf,#00f,#f0f,red)']}, '100px'],
  bg: ['Hintergrund', {
    luigi: ['Luigi-Grün', {bg: '#064a30', bg2: '#064a30', c1: '#0b6241', c2: '#075339', c3: '#05432c', cream: '#fff', l1: 'rgba(255,255,255,.2)', l2: 'rgba(255,255,255,.42)', m1: '#b3d2c3', m2: '#d9e9e1', m3: '#9cc3b0', ik: '#0b0f0d'}, '#064a30'],
    kohle: ['Kohle', {bg: '#151513', bg2: '#151513', c1: '#262623', c2: '#1e1e1b', c3: '#191917', cream: '#ece6d8', l1: 'rgba(236,230,216,.16)', l2: 'rgba(236,230,216,.34)', m1: '#aaa598', m2: '#cdc8ba', m3: '#959084'}, '#262623'],
    nacht: ['Nachtblau', {bg: '#1d2740', bg2: '#080b13', c1: '#1d2433', c2: '#121722', c3: '#0c101a'}, '#1d2740'],
    schwarz: ['Schwarz', {bg: '#0c0c0e', bg2: '#000', c1: '#1c1c1f', c2: '#131315', c3: '#0b0b0d'}, '#000'],
    anthrazit: ['Anthrazit', {bg: '#3a3d44', bg2: '#17181b', c1: '#2b2d33', c2: '#1f2125', c3: '#17181b'}, '#3a3d44'],
    wein: ['Weinrot', {bg: '#431520', bg2: '#12060a', c1: '#2c1a20', c2: '#1d1116', c3: '#140b0f'}, '#5a1c2b'],
    wald: ['Waldgrün', {bg: '#12382a', bg2: '#05100b', c1: '#18291f', c2: '#101c16', c3: '#0a130e'}, '#17503a'],
    violett: ['Violett', {bg: '#2d1a4a', bg2: '#0b0614', c1: '#241a35', c2: '#181124', c3: '#100b19'}, '#3d2466'],
    petrol: ['Petrol', {bg: '#0f3a44', bg2: '#041013', c1: '#17292e', c2: '#101d21', c3: '#0a1417'}, '#14505e'],
    braun: ['Holzbraun', {bg: '#43301f', bg2: '#140d07', c1: '#2d231a', c2: '#1f1811', c3: '#15100b'}, '#5b412a'],
    eigen: ['Eigene', {}, 'conic-gradient(red,#ff0,#0c0,#0cf,#00f,#f0f,red)']}, '100px'],
  uf: ['Schrift im Dashboard', {oswald: ['Oswald', {uf: '"Oswald"'}], source: ['Schlicht', {uf: '"Source Sans Pro"'}], barlow: ['Barlow', {uf: '"Barlow Condensed"'}], teko: ['Teko', {uf: '"Teko"'}], russo: ['Russo', {uf: '"Russo One"'}]}, '100px'],
  bo: ['Dartscheibe im Hintergrund', {aus: ['Aus', {bo: 0}], leicht: ['Dezent', {bo: .08}], normal: ['Normal', {bo: .16}], stark: ['Kräftig', {bo: .38}]}, '70px'],
  bs: ['Drehung der Scheibe', {aus: ['Steht', {bs: '240s'}], langsam: ['Langsam', {bs: '240s'}], schnell: ['Schneller', {bs: '60s'}]}],
  li: ['Farbstreifen ganz oben', {an: ['An', {}], aus: ['Aus', {}]}],
  te: ['Effekt des Turniernamens', {ohne: ['Ohne', {}], schatten: ['Schatten', {}], leuchten: ['Leuchten', {}], kontur: ['Kontur', {}], glanz: ['Glanz', {}]}, '90px'],
  tw: ['Buchstabenabstand', {eng: ['Eng', {tl: '-.01em'}], normal: ['Normal', {tl: '.02em'}], weit: ['Weit', {tl: '.1em'}]}],
  kf: ['Farbe der Knöpfe', {rot: ['Rot', {kb: '#d3202a', ks: '#9c1219', kt: '#fff'}, '#d3202a'], akzent: ['Akzent', {kb: 'var(--a2)', ks: 'var(--a1)', kt: '#fff'}, 'var(--a2)'], gruen: ['Grün', {kb: '#15803f', ks: '#0a4f25', kt: '#fff'}, '#15803f'], gold: ['Gold', {kb: '#f0bd4a', ks: '#a87a14', kt: '#1b1a17'}, '#f0bd4a'], weiss: ['Weiß', {kb: '#f2f5fb', ks: '#9aa6bd', kt: '#131722'}, '#f2f5fb']}, '100px'],
  mu: ['Muster', {aus: ['Ohne', {}], streifen: ['Streifen', {}], punkte: ['Punkte', {}], karbon: ['Karbon', {}], strahlen: ['Strahlen', {}], licht: ['Scheinwerfer', {}]}, '100px'],
  fx: ['Bewegung', {aus: ['Ohne', {}], schnee: ['Schnee', {}], funken: ['Funken', {}], konfetti: ['Konfetti', {}]}, '90px'],
  bi: ['Eigenes Hintergrundbild', {aus: ['Ohne', {}], an: ['Eigenes Bild', {}]}],
  id: ['Bild abdunkeln', {wenig: ['Wenig', {idim: .2}], normal: ['Normal', {idim: .45}], stark: ['Stark', {idim: .7}]}],
  bf: ['Farben der Scheibe', {
    klassik: ['Klassisch', {b1: '#171717', b2: '#ded6c5', b3: '#e5352d', b4: '#0a8f48', b5: '#0d0d0e'}, 'linear-gradient(90deg,#e5352d 50%,#0a8f48 50%)'],
    blau: ['Blau/Rot', {b1: '#111a33', b2: '#e8ecf5', b3: '#e5352d', b4: '#1767ec', b5: '#0a0f1d'}, 'linear-gradient(90deg,#e5352d 50%,#1767ec 50%)'],
    gold: ['Gold', {b1: '#171510', b2: '#d9c48e', b3: '#b98a1f', b4: '#f0cf72', b5: '#0d0b07'}, 'linear-gradient(90deg,#b98a1f 50%,#f0cf72 50%)'],
    akzent: ['Akzent', {b1: '#15171c', b2: '#e4e7ee', b3: 'var(--a2)', b4: 'var(--a4)', b5: '#0b0c10'}, 'linear-gradient(90deg,var(--a2) 50%,var(--a4) 50%)'],
    sw: ['Schwarz-Weiß', {b1: '#151515', b2: '#dcdcdc', b3: '#777', b4: '#b5b5b5', b5: '#0b0b0b'}, 'linear-gradient(90deg,#222 50%,#ddd 50%)']}, '110px'],
  bp: ['Platz der Scheibe', {mitte: ['Mitte', {bx: '50%', by: '55%'}], links: ['Links', {bx: '4%', by: '55%'}], rechts: ['Rechts', {bx: '96%', by: '55%'}], unten: ['Unten', {bx: '50%', by: '104%'}]}, '80px'],
  bz: ['Größe der Scheibe', {klein: ['Klein', {bz: '72vmin'}], normal: ['Normal', {bz: 'min(115vmin,1100px)'}], riesig: ['Riesig', {bz: '175vmin'}]}],
  lb: ['Zeichen neben dem Namen', {an: ['An', {}], aus: ['Aus', {}]}],
  lo: ['CVJM-Logo oben rechts', {an: ['An', {}], aus: ['Aus', {}]}],
  ec: ['Ecken', {klar: ['Klar', {er: '0px', eb: '4px'}], eckig: ['Eckig', {er: '2px', eb: '2px'}], normal: ['Normal', {er: '16px', eb: '10px'}], rund: ['Sehr rund', {er: '28px', eb: '22px'}]}],
  ka: ['Karten durchsichtig', {nein: ['Nein', {}], leicht: ['Leicht', {}], stark: ['Stark', {}]}],
  ho: ['Kopfzeile der Karten', {linie: ['Linie', {}], verlauf: ['Verlauf', {}], voll: ['Einfarbig', {}], dunkel: ['Dunkel', {}], hell: ['Hell', {}]}, '80px'],
  ze: ['Tabellenzeilen', {linien: ['Linien', {}], zebra: ['Zebra', {}], ohne: ['Ohne', {}]}],
  sn: ['Spielernamen im Turnier', {gross: ['GROSS', {sn: 'uppercase'}], normal: ['Wie eingetippt', {sn: 'none'}]}]
};
const DTABS = {vl: ['Vorlagen', []], ti: ['Name', ['tf', 'ts', 'tu', 'tc', 'te', 'tw']], fa: ['Farben', ['ac', 'kf', 'bg']], hg: ['Hintergrund', ['bi', 'id', 'mu', 'fx', 'li']], sc: ['Scheibe', ['bf', 'bo', 'bp', 'bz', 'bs', 'lb']], kt: ['Karten', ['uf', 'sn', 'ho', 'ec', 'ka', 'ze', 'lo']]};
const DVOR = { // Vorlagen: Abweichungen vom Standard
  std: ['Luigi 180', {}, '#064a30', '#fff'],
  kohle: ['Kohle', {bg: 'kohle'}, '#262623', '#ece6d8'],
  nacht: ['Nachtblau', {tf: 'russo', tu: 'gross', ac: 'blau', bg: 'nacht', bo: 'normal', li: 'an', ec: 'normal', ho: 'verlauf', sn: 'gross'}, '#1d2740', '#8fc1ff'],
  buehne: ['Große Bühne', {bg: 'schwarz', ac: 'rot', tc: 'gold', mu: 'licht', bo: 'stark', tf: 'anton', te: 'schatten'}, '#000', '#f0bd4a'],
  xmas: ['Weihnachten', {bg: 'wald', ac: 'rot', kf: 'gold', tf: 'xmas', tu: 'normal', tc: 'gold', fx: 'schnee', ts: 'l'}, '#17503a', '#f0bd4a'],
  neon: ['Neon', {bg: 'schwarz', ac: 'pink', kf: 'akzent', tf: 'orbit', te: 'leuchten', bf: 'akzent', mu: 'punkte', ho: 'dunkel'}, '#0c0c0e', '#ff58b2'],
  gold: ['Goldfinale', {bg: 'schwarz', ac: 'gold', kf: 'gold', tc: 'gold', te: 'glanz', bf: 'gold', fx: 'funken'}, '#171510', '#f0cf72'],
  tafel: ['Kreidetafel', {bg: 'wald', ac: 'grau', kf: 'weiss', tf: 'marker', ho: 'dunkel', bf: 'sw', ec: 'eckig', bo: 'leicht', li: 'aus'}, '#12382a', '#fff'],
  kneipe: ['Kneipe', {bg: 'braun', ac: 'gruen', kf: 'gold', tf: 'bebas', tc: 'gold', bo: 'stark', bz: 'riesig', bp: 'unten'}, '#5b412a', '#f0bd4a'],
  cvjm: ['CVJM', {bg: 'anthrazit', ac: 'rot', tf: 'source', bf: 'sw', ho: 'voll'}, '#3a3d44', '#ffa3a8'],
  comic: ['Comic', {bg: 'violett', ac: 'orange', tf: 'comic', te: 'kontur', ec: 'rund', mu: 'strahlen', fx: 'konfetti'}, '#3d2466', '#ff8a3a'],
  eis: ['Eis', {bg: 'petrol', ac: 'tuerkis', kf: 'weiss', tf: 'racing', tc: 'akzent', bf: 'akzent', ka: 'leicht', fx: 'schnee'}, '#14505e', '#8ceaf0'],
  karbon: ['Karbon', {bg: 'anthrazit', ac: 'orange', kf: 'akzent', tf: 'army', mu: 'karbon', ec: 'eckig', ho: 'dunkel', li: 'aus'}, '#1f2125', '#ff8a3a'],
  ruhig: ['Schlicht', {bg: 'schwarz', ac: 'grau', kf: 'weiss', tf: 'source', uf: 'source', bo: 'aus', li: 'aus', ho: 'dunkel', ze: 'ohne', tu: 'normal', sn: 'normal'}, '#000', '#cfd6e2']
};
const DZ0 = {tf: 'oswald', ts: 'm', tu: 'normal', tc: 'weiss', ac: 'scheibe', bg: 'luigi', uf: 'oswald', bo: 'leicht', bs: 'langsam', li: 'aus', te: 'ohne', tw: 'normal', kf: 'rot', mu: 'aus', fx: 'aus', bi: 'aus', id: 'normal', bf: 'klassik', bp: 'mitte', bz: 'normal', lb: 'an', lo: 'an', ec: 'klar', ka: 'nein', ho: 'linie', ze: 'linien', sn: 'normal', tcx: '#ffd23f', acx: '#1767ec', bgx: '#1d2740'};
let DS = {...DZ0}; try { DS = {...DZ0, ...JSON.parse(localStorage.getItem('cvjm-design') || '{}')}; } catch (e) {}
const hex3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), toHex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
const mixc = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), lumi = c => { const [r, g, b] = c.map(x => { x /= 255; return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
function ownAccent(h) { // aus einer Farbe alle Abstufungen; Flächen so dunkel, dass weiße Schrift lesbar bleibt
  const c = hex3(h), W = [255, 255, 255], K = [0, 0, 0]; let m = c, b = c;
  while (lumi(m) > .24) m = mixc(m, K, .06);
  while (lumi(b) < .16) b = mixc(b, W, .08);
  return {a1: toHex(mixc(m, K, .5)), a2: toHex(m), a3: toHex(b), a4: toHex(mixc(b, W, .5)), a5: toHex(mixc(b, W, .78)), ar: b.map(Math.round).join()};
}
function ownBg(h) {
  const K = [0, 0, 0]; let c = hex3(h); while (lumi(c) > .06) c = mixc(c, K, .06);
  const d = mixc(c, [30, 32, 38], .45);
  return {bg: toHex(c), bg2: toHex(mixc(c, K, .72)), c1: toHex(mixc(d, K, .2)), c2: toHex(mixc(d, K, .42)), c3: toHex(mixc(d, K, .6))};
}
if (!DS.v && Object.entries({...DZ0, ...DVOR.nacht[1]}).every(([k, v]) => ['bi', 'id', 'tcx', 'acx', 'bgx'].includes(k) || DS[k] === v)) DS = {...DZ0, bi: DS.bi, id: DS.id}; // bisher nur die alte Vorgabe benutzt: neue Vorgabe nehmen
else if (!DS.v && localStorage.getItem('cvjm-design')) try { // selbst eingestelltes altes Design: unter „Meine Designs“ aufheben, einmalig auf die neue Vorgabe wechseln
  const f = JSON.parse(localStorage.getItem('cvjm-design-fav') || '[]'), d = {...DZ0, ...DVOR.nacht[1], ...JSON.parse(localStorage.getItem('cvjm-design'))};
  localStorage.setItem('cvjm-design-fav', JSON.stringify((Array.isArray(f) ? f : []).concat({n: 'Bisheriges Design', d})));
  localStorage.setItem('cvjm-design', JSON.stringify({...DZ0, v: 3})); DS = {...DZ0};
} catch (e) {}
if (DS.v === 2) { if (DS.bg === 'kohle' && Object.keys(DZ0).every(k => ['bi', 'id', 'tcx', 'acx', 'bgx', 'bg'].includes(k) || DS[k] === DZ0[k])) DS.bg = 'luigi'; DS.v = 3; try { localStorage.setItem('cvjm-design', JSON.stringify(DS)); } catch (e) {} } // unverändert gelassen: neue Vorgabe nehmen
let BGIMG = null; try { BGIMG = localStorage.getItem('cvjm-bgimg'); } catch (e) {}
function applyDesign() {
  const st = document.documentElement.style, V = {ik: '#151513', cream: '#e9eefa', l1: 'rgba(200,212,240,.15)', l2: 'rgba(200,212,240,.25)', m1: '#aab6ce', m2: '#c3cde0', m3: '#93a0ba'};
  for (const k in DZ) { if (!Object.prototype.hasOwnProperty.call(DZ[k][1], DS[k])) DS[k] = DZ0[k]; Object.assign(V, DZ[k][1][DS[k]][1]); document.body.setAttribute('data-z-' + k, DS[k]); }
  ['tcx', 'acx', 'bgx'].forEach(k => { if (!/^#[0-9a-f]{6}$/i.test(DS[k])) DS[k] = DZ0[k]; });
  if (DS.tc === 'eigen') V.tc = DS.tcx;
  if (DS.ac === 'eigen') Object.assign(V, ownAccent(DS.acx));
  if (DS.bg === 'eigen') Object.assign(V, ownBg(DS.bgx));
  V.c4 = toHex(mixc(hex3(V.c3), [0, 0, 0], .12));
  const al = {nein: 1, leicht: .82, stark: .58}[DS.ka];
  if (al < 1) ['c1', 'c2', 'c3'].forEach(k => { V[k] = `rgba(${hex3(V[k]).join()},${al})`; });
  for (const n in V) st.setProperty('--' + n, V[n]);
  document.body.classList.toggle('nospin', DS.bs === 'aus'); document.body.classList.toggle('nolight', DS.li === 'aus');
  const layer = (id, on) => { let e = $(id); if (on && !e) { e = document.createElement('div'); e.id = id; e.setAttribute('aria-hidden', 'true'); $('bgboard').before(e); } else if (!on && e) e.remove(); return on ? e : null; };
  const im = layer('bgimg', DS.bi === 'an' && BGIMG); if (im && im._src !== BGIMG) { im.style.backgroundImage = `url("${BGIMG}")`; im._src = BGIMG; }
  layer('bgpat', DS.mu !== 'aus');
  const fx = layer('bgfx', DS.fx !== 'aus');
  if (fx && fx.className !== DS.fx) {
    const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2), K = ['#ff4a55', '#f0bd4a', '#25c272', '#2f7dff', '#ff58b2'];
    fx.className = DS.fx; fx.innerHTML = Array.from({length: 36}, (_, i) => `<i style="--x:${r(-4, 100)}%;--s:${r(3, 8)}px;--o:${r(.25, .7)};--d:${r(9, 20)}s;--w:-${r(0, 20)}s;--c:${K[i % 5]}"></i>`).join('');
  }
}
function fitTitle() { // Turniername so groß wie eingestellt, aber ohne Umbruch mitten im Wort und höchstens zwei Zeilen
  const n = $('tname'), h = n && n.closest('h1'); if (!n || BOARDHASH || H.view !== 'sport' || !h.clientWidth) return;
  const ok = (k, lines) => { n.style.setProperty('--tz', k.toFixed(2)); return n.scrollWidth <= n.clientWidth + 1 && n.offsetHeight <= parseFloat(getComputedStyle(n).fontSize) * (lines + .4); };
  for (let k = 1; k > .74; k -= .05) if (ok(k, 1)) return; // lieber eine Zeile, etwas kleiner
  for (let k = 1; k > .3; k -= .05) if (ok(k, 2)) return;
}
const BOARDHASH = /^#board/.test(location.hash);
let DTAB = 'vl', DFAV = []; try { const a = JSON.parse(localStorage.getItem('cvjm-design-fav') || '[]'); if (Array.isArray(a)) DFAV = a.filter(x => x && typeof x.n === 'string' && x.d); } catch (e) {}
const dkeep = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const vorOf = v => ({...DZ0, ...(v === 'std' || v === 'kohle' ? {} : DVOR.nacht[1]), ...DVOR[v][1], bi: DS.bi, id: DS.id, tcx: DS.tcx, acx: DS.acx, bgx: DS.bgx}); // eigenes Bild und eigene Farben bleiben erhalten
function dgroup(k) {
  const [t, o, w] = DZ[k];
  return `<span class="dl">${t}</span><div class="do${k === 'tf' || k === 'uf' ? ' fo' : ''}" role="group" aria-label="${t}"${w ? ` style="--w:${w}"` : ''}>` + Object.entries(o).map(([v, [l, c, dotc]]) => `<button data-ds="${k}" data-v="${v}" aria-pressed="${DS[k] === v}">${dotc ? `<i style="background:${dotc}"></i>` : ''}<span>${l}</span></button>`).join('') + '</div>'
    + (DS[k] === 'eigen' ? `<label class="dx"><input type="color" data-dc="${k}x" value="${DS[k + 'x']}"> Farbe antippen und aussuchen</label>` : '')
    + (k === 'bi' && DS.bi === 'an' ? '<button class="ghost dwide" data-ds="bild">Anderes Bild wählen</button>' : '');
}
function drawDesign() {
  const el = $('dsgn'); if (!el) return;
  const od = el.querySelector('.db'), y = od && od.dataset.t === DTAB ? od.scrollTop : 0, same = (a, b) => Object.keys(DZ).every(k => a[k] === b[k]);
  const body = DTAB !== 'vl' ? DTABS[DTAB][1].filter(k => k !== 'id' || DS.bi === 'an').map(dgroup).join('')
    : '<span class="dl">Fertige Vorlagen</span><div class="do dv" style="--w:150px">' + Object.entries(DVOR).map(([v, [l, , c1, c2]]) => `<button data-ds="vor" data-v="${v}" aria-pressed="${same(DS, vorOf(v))}"><u style="background:${c1};color:${c2}">Aa</u><span>${l}</span></button>`).join('') + '</div>'
      + '<button class="ghost dwide" data-ds="zufall">Zufall: überrasch mich</button>'
      + '<span class="dl">Meine Designs</span>' + (DFAV.map((f, i) => `<div class="dfav"><button data-ds="fav" data-v="${i}">${esc(f.n)}</button><button data-ds="favx" data-v="${i}" aria-label="${esc(f.n)} löschen">✕</button></div>`).join('') || '<p class="dn">Noch keins gemerkt. Stell dir etwas zusammen und merke es dir hier.</p>')
      + '<button class="ghost dwide" data-ds="favneu">＋ Jetziges Design merken</button>';
  el.innerHTML = '<div class="dh"><h3>Design</h3><button data-ds="zu">Schließen</button></div><div class="dt" role="tablist">'
    + Object.entries(DTABS).map(([k, [l]]) => `<button role="tab" data-ds="tab" data-v="${k}" aria-selected="${k === DTAB}">${l}</button>`).join('') + `</div><div class="db" data-t="${DTAB}">${body}</div>`
    + '<div class="df"><button class="ghost" data-ds="std">↺ Standard</button><button class="red" data-ds="zu">Fertig</button></div>';
  ['tf', 'uf'].forEach(k => el.querySelectorAll(`[data-ds="${k}"] span`).forEach(s => s.style.setProperty('font-family', DZ[k][1][s.parentNode.dataset.v][1][k], 'important')));
  el.querySelector('.db').scrollTop = y;
}
function pickBg() { // eigenes Bild verkleinern und im Browser speichern; es verlässt das Gerät nicht
  const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
  i.onchange = async () => {
    const f = i.files[0]; if (!f) return; const u = URL.createObjectURL(f), im = await loadImg(u); URL.revokeObjectURL(u);
    if (!im) { alert('Dieses Bild kann nicht gelesen werden.'); return; }
    const z = Math.min(1, 1920 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.max(1, im.width * z); c.height = Math.max(1, im.height * z);
    c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
    const d = c.toDataURL('image/jpeg', .78); if (!dkeep('cvjm-bgimg', d)) { alert('Das Bild ist zu groß für den Browser-Speicher. Bitte ein kleineres nehmen.'); return; }
    BGIMG = d; DS.bi = 'an'; setDesign();
  };
  i.click();
}
function setDesign() { dkeep('cvjm-design', JSON.stringify({...DS, v: 3})); applyDesign(); drawDesign(); document.fonts.ready.then(fitView); fitView(); }
function openDesign() {
  OV = null; drawModal(); if ($('dsgn')) return;
  const el = document.createElement('aside'); el.id = 'dsgn'; el.className = 'noprint'; el.setAttribute('aria-label', 'Design'); document.body.appendChild(el); drawDesign();
  el.oninput = e => { const k = e.target.dataset.dc; if (k) { DS[k] = e.target.value; dkeep('cvjm-design', JSON.stringify({...DS, v: 3})); applyDesign(); } };
  el.onclick = e => {
    const b = e.target.closest('[data-ds]'); if (!b) return; const k = b.dataset.ds, v = b.dataset.v;
    if (k === 'zu') { el.remove(); return; }
    if (k === 'tab') { DTAB = v; drawDesign(); el.querySelector('[aria-selected=true]').focus(); return; }
    if (k === 'bild' || (k === 'bi' && v === 'an' && !BGIMG)) { pickBg(); return; }
    if (k === 'favneu') { const n = (prompt('Name für dieses Design:', 'Mein Design ' + (DFAV.length + 1)) || '').trim().slice(0, 30); if (!n) return; DFAV = DFAV.filter(f => f.n !== n).concat({n, d: {...DS}}); dkeep('cvjm-design-fav', JSON.stringify(DFAV)); drawDesign(); return; }
    if (k === 'favx') { if (!confirm('„' + DFAV[v].n + '“ löschen?')) return; DFAV.splice(v, 1); dkeep('cvjm-design-fav', JSON.stringify(DFAV)); drawDesign(); return; }
    if (k === 'std') DS = {...DZ0};
    else if (k === 'vor') DS = vorOf(v);
    else if (k === 'fav') DS = {...DZ0, ...DFAV[v].d};
    else if (k === 'zufall') ['tf', 'tc', 'te', 'ac', 'kf', 'bg', 'mu', 'bf', 'bo', 'bp', 'ho', 'ec'].forEach(q => { const a = Object.keys(DZ[q][1]).filter(x => x !== 'eigen'); DS[q] = a[Math.floor(Math.random() * a.length)]; });
    else DS[k] = v;
    setDesign(); const n = v != null && el.querySelector(`[data-ds="${k}"][data-v="${v}"]`); if (n) n.focus({preventScroll: true});
  };
}
if (BOARDHASH) DS = {...DZ0}; // die Anzeige an der Scheibe hat immer die Vorgabe
applyDesign();
let PREVDONE = null, PREVK = null, LASTPHASE = '';
function render() {
  const hub = H.view === 'hub';
  document.body.classList.toggle('setupmode', !hub && TAB() === 'tour' && S.phase === 'setup'); drawNav(); document.body.classList.toggle('hubmode', hub); $('hubtop').hidden = !hub; $('hubfoot').hidden = !hub;
  $('hub').hidden = !hub; $('tools').hidden = hub;
  if (hub && $('dsgn')) $('dsgn').remove();
  if (hub) { ['start', 'online', 'setup', 'assign-sec', 'single', 'groups', 'tour'].forEach(i => $(i).hidden = true); drawHub(); setHead(); drawModal(); return; }
  document.querySelectorAll('.man-l,.sdet,.ddet').forEach(e => e.hidden = !SP().counter);
  $('khint').textContent = SP().counter ? 'Tippe auf ein Ergebnisfeld, um das Spiel mit dem Dartcounter zu spielen. Wer mehr Legs hat, kommt weiter.'
    : 'Trage die ' + SP().unit + ' in die Felder ein. Wer mehr hat, kommt weiter. Ein Unentschieden ist in der KO-Runde nicht möglich (bei Gleichstand das Ergebnis nach Verlängerung oder Elfmeterschießen eintragen).';
  document.querySelectorAll('.man').forEach(c => c.checked = S.manual);
  setHead(); drawLink(); document.querySelectorAll('.statbox').forEach(e => e.innerHTML = statsHTML());
  document.querySelectorAll('.pmbox').forEach(e => e.innerHTML = pmHTML());
  drawModal();
  const a = document.activeElement, f = a && a.dataset && a.dataset.id;
  draw();
  if (f) { const el = document.querySelector('[data-id="' + f + '"]'); if (el) el.focus(); }
  reapBoards(); syncBoards(); fitView();
  const vp = TAB() + S.phase; if (vp !== LASTPHASE) { LASTPHASE = vp; PREVDONE = null; PREVK = null; const w = $(S.phase === 'ko' ? 'bracket' : 'gwrap'); if (w && (S.phase === 'groups' || S.phase === 'ko')) { w.classList.remove('intro'); void w.offsetWidth; w.classList.add('intro'); } }
  PREVDONE = new Set(Object.keys(S.gres).filter(k => okG(S.gres[k])));
  PREVK = new Set(Object.keys(S.kres || {}).filter(k => winOf(S.kres[k])));
}

// ---------- Eingaben ----------
const botNm = n => /^Dartbot \d+$/i.test(n) && (alert('„' + n + '“ ist für den Dartbot reserviert. Bitte einen anderen Namen wählen.'), true);
function add() {
  $('name').value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean).forEach(n => {
    if (botNm(n)) return;
    if (S.players.length < 100 && !S.players.some(p => p.toLowerCase() === n.toLowerCase())) S.players.push(n);
  });
  $('name').value = ''; save(); render(); $('name').focus();
}
$('add').onclick = add;
$('name').onkeydown = e => { if (e.key === 'Enter') add(); };
$('chips').onclick = e => { const b = e.target.closest('button'); if (b) { S.players.splice(+b.dataset.i, 1); save(); render(); } };
$('adv').onchange = e => { S.adv = +e.target.value; save(); render(); };
$('fill').onchange = e => { S.fill = e.target.checked; save(); render(); };
document.querySelectorAll('input[name=mode]').forEach(r => r.onchange = () => { S.mode = r.value; save(); render(); });
function toAssign() {
  S.ag = Math.ceil(S.players.length / S.gsize);
  const am = {}; S.players.forEach(p => { const v = S.am[p]; am[p] = Number.isInteger(v) && v >= 0 && v < S.ag ? v : -1; });
  S.am = am; S.phase = 'assign'; save(); render();
}
$('go').onclick = () => { if (!lg() && S.assign === 'manual') toAssign(); else startGroups(); };
$('lgames').onchange = e => { S.lgames = +e.target.value; save(); render(); };
$('gsize').onchange = e => { S.gsize = +e.target.value; save(); render(); };
$('assign').onchange = e => { S.assign = e.target.value; save(); render(); };
$('abackb').onclick = () => { S.phase = 'setup'; save(); render(); };
$('arand').onclick = () => { shuffle(S.players).forEach((p, i) => S.am[p] = i % S.ag); save(); render(); };
$('awrap').onchange = e => { const t = e.target; if (t.dataset.pi == null) return; S.am[S.players[+t.dataset.pi]] = +t.value; save(); render(); };
$('astart').onclick = () => {
  S.groups = Array.from({length: S.ag}, (_, i) => S.players.filter(p => S.am[p] === i));
  freeBoards(); S.gres = {}; S.kres = {}; S.mst = {}; S.mavg = {}; S.tb = {}; S.wd = []; S.seq = []; S.tid = Date.now(); S.simu = 0; S.phase = 'groups'; save(); render();
};
$('clear').onclick = () => { if (confirm(`Alle ${S.players.length} Spieler aus der Liste entfernen?${syLoad().k ? ' Sie verschwinden auch auf den verbundenen Laptops.' : ''}`)) { S.demo = 0; S.players = []; S.am = {}; S.sel = []; save(); render(); } };
function endTournament() { // Turnier beenden: zurück zur Spielerliste, Spieler bleiben
  if (!confirm('Turnier beenden und zurück zur Spielerliste?\nAlle Ergebnisse dieses Turniers werden gelöscht, die Spieler bleiben in der Liste. Tipp: vorher „Speichern“ antippen.')) return;
  SIM.run = false; ['winov', 'cer', 'evalp', 'simbadge'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
  freeBoards(); OV = null; MD = null;
  S.groups = []; S.fx = []; S.order = []; S.lucky = []; S.gres = {}; S.kres = {}; S.mst = {}; S.mavg = {}; S.tb = {}; S.wd = []; S.wd0 = []; S.seq = []; S.cel = 0; S.simu = 0; S.tid = Date.now(); S.phase = 'setup';
  save(); drawModal(); render(); scrollTo(0, 0);
}
$('gback').onclick = () => { if (confirm('Zurück? Alle Ergebnisse gehen dabei verloren.')) { freeBoards(); S.phase = !lg() && S.assign === 'manual' ? 'assign' : 'setup'; S.gres = {}; S.kres = {}; S.mst = {}; S.mavg = {}; S.tb = {}; S.wd = []; S.seq = []; save(); render(); } };
$('kostart').onclick = startKO;
$('kback').onclick = () => { if (confirm('Zurück zu den Gruppen? Die KO-Ergebnisse gehen dabei verloren.')) { freeBoards(); S.phase = 'groups'; S.kres = {}; dropK(); S.wd = (S.wd0 || []).slice(); S.seq = []; save(); render(); } };
document.querySelectorAll('.pr').forEach(b => b.onclick = () => window.print());

document.addEventListener('change', e => {
  const t = e.target; if (!t.classList || !t.classList.contains('leg')) return;
  const isG = t.dataset.t === 'g', res = isG ? S.gres : S.kres, key = t.dataset.key;
  delete S.mst[(isG ? 'g:' : 'k:') + key];
  const v = t.value === '' ? null : Math.max(0, parseInt(t.value, 10));
  let r0, m0, w0;
  if (!isG) { [r0, m0] = key.split('-').map(Number); w0 = compute()[r0][m0].w; }
  const o = res[key] || {a: null, b: null}; o[t.dataset.s] = isNaN(v) ? null : v;
  if (o.a === null && o.b === null) delete res[key]; else res[key] = o;
  if (!isG && compute()[r0][m0].w !== w0) { // Sieger geändert: Folgespiele zurücksetzen
    let mm = m0; for (let rr = r0 + 1; rr < Math.log2(S.order.length); rr++) { mm >>= 1; delete S.kres[rr + '-' + mm]; delete S.mst['k:' + rr + '-' + mm]; }
  }
  arcHand((isG ? 'g:' : 'k:') + key, isG, key, res[key]);
  save(); setTimeout(render, 0);
});

// ---------- Dartcounter ----------
document.querySelectorAll('.man').forEach(c => c.onchange = () => { S.manual = c.checked; save(); render(); });

let DCW = []; // geöffnete Dartcounter-Fenster
function setRes(isG, key, a, b) {
  if (isG === 's') { finishSingle(key, a, b); return; }
  let r0, m0, w0;
  if (!isG) { [r0, m0] = key.split('-').map(Number); w0 = compute()[r0][m0].w; }
  (isG ? S.gres : S.kres)[key] = {a, b};
  if (!isG && compute()[r0][m0].w !== w0) { let mm = m0; for (let rr = r0 + 1; rr < Math.log2(S.order.length); rr++) { mm >>= 1; delete S.kres[rr + '-' + mm]; delete S.mst['k:' + rr + '-' + mm]; } }
  save(); render();
}
function matchInfo(isG, key) {
  if (isG === 's') { // Eins gegen Eins / Trainingsmodus
    const g = S.sgs[key]; if (!g) return null;
    return {a: g.names[0], b: g.names.slice(1).join(' · '), names: g.names, isG: 's', key, rk: null, fmtTxt: sfmt(g), id: 's:' + key,
      cfg: {names: g.names, start: g.start, legs: g.legs, sets: g.sets || 1, dout: g.dout, gm: g.gm || 'x01', ...(Number.isInteger(g.first) ? {first: g.first} : {}), ...(g.net ? {net: g.net} : {}), ...emoCfg(g.names, g.emo), key: ['dc', S.tid, 's', key, g.gm || 'x01', g.start, g.legs + (g.sets > 1 ? 'x' + g.sets : ''), g.dout ? 'd' : 's', g.names.join('+')].join('|')}};
  }
  let a, b;
  if (isG) { const [gi, i, j] = key.split(':').map(Number); a = S.groups[gi][i]; b = S.groups[gi][j]; }
  else { const [r, m] = key.split('-').map(Number), mt = compute()[r][m]; a = mt.a; b = mt.b; }
  if (!a || !b) return null;
  const rk = isG ? 'v' : ['f', 'h', 'q', 'a'][Math.min(3, Math.log2(S.order.length) - 1 - +key.split('-')[0])];
  const rc = rounds()[rk], legs = rc.legs;
  return {a, b, isG, key, rk, id: (isG ? 'g:' : 'k:') + key,
    cfg: {names: [a, b], start: rc.start, legs, dout: rc.dout, ...emoCfg([a, b]), key: ['dc', S.tid, isG ? 'g' : 'k', key, rc.start, legs, rc.dout ? 'd' : 's', a, b].join('|')}};
}
const emoCfg = (names, e) => { const B = names.filter(fgLv).map(figOf); return {emo: names.map((n, i) => { if (e && figOk(e[i])) return e[i]; const k = figOf(n); return !fgLv(n) && B.includes(k) && (S.emt || {})[nkey(n)] === 1 ? '' : k; })}; }; // spielt der Dartbot mit derselben Figur mit, bekommt der Spieler für dieses Spiel eine andere, außer er hat sie selbst ausgesucht
const SBFONT = /*@fontstring barlow*/;
(() => { const st = document.createElement('style'); st.textContent = SBFONT; document.head.appendChild(st); })();
function dcDoc(cfg, title) {
  return DC_HTML.replace('/*__CFG__*/', () => 'const FGW=' + JSON.stringify(FGW) + ',DCFG=' + JSON.stringify(cfg).replace(/</g, '\\u003c') + ';')
    .replace(/<title>.*?<\/title>/, () => '<title>' + esc(title) + '</title>')
    .replace('<title>', () => '<style>' + SBFONT + '.rem,.lg,.nm,#meta,#turn,.badge,.co,.st{font-family:"Barlow Condensed","Arial Narrow",sans-serif!important}.rem{font-weight:800!important;letter-spacing:.01em}.nm{text-transform:uppercase;font-weight:700;letter-spacing:.04em}.lg{font-weight:800}</style><title>');
}
function logStart(mi) { if (mi.isG !== 's' && !S.seq.some(e => e.id === mi.id)) { S.seq.push({id: mi.id, p: mi.names || [mi.a, mi.b]}); save(); } }

// Fenster auf dem eigenen Gerät; mit "reuse" wird ein offenes Fenster für das nächste Spiel wiederverwendet
function openDC(isG, key, reuse) {
  const mi = matchInfo(isG, key); if (!mi) return;
  DCW = DCW.filter(w => w.win && !w.win.closed);
  if (!reuse) { const ex = DCW.find(w => w.id === mi.id); if (ex) { ex.win.focus(); return; } }
  let win = reuse;
  if (!win) {
    const n = DCW.length;
    win = window.open('', '_blank', `popup=yes,width=430,height=820,left=${Math.max(0, (screen.availWidth || 1200) - 460 - (n % 3) * 40)},top=${30 + (n % 3) * 40}`);
    if (!win) { alert('Der Browser hat das neue Fenster blockiert. Bitte Pop-ups für diese Seite erlauben und noch einmal tippen.'); return; }
  }
  win.document.open(); win.document.write(dcDoc(mi.cfg, (mi.names || [mi.a, mi.b]).join(' gegen '))); win.document.close();
  let w = DCW.find(x => x.win === win); if (!w) { w = {win}; DCW.push(w); }
  Object.assign(w, {id: mi.id, isG, key, p: mi.names || [mi.a, mi.b], done: false});
  logStart(mi); render();
}
function closeDC(keep) { DCW.forEach(w => { try { w.win.close(); } catch (e) {} }); DCW = []; if (keep) { Object.values(SES).forEach(x => x.es && x.es.close()); SES = {}; MD = null; } else closeRelay(); } // keep: iPad-Codes bleiben gespeichert (Sportart wechseln)
document.addEventListener('keydown', e => {
  const t = e.target;
  if (e.key === 'Enter' && t.classList && t.classList.contains('leg') && t.readOnly) askStart(t.dataset.t === 'g', t.dataset.key);
});
document.addEventListener('click', e => {
  const t = e.target;
  if (t.classList && t.classList.contains('leg') && t.readOnly) { // gespieltes Spiel: erst die Statistik, von dort aus korrigieren
    const id = t.dataset.t + ':' + t.dataset.key, g = t.value !== '' && tourStat(id);
    if (g) showMatch(g, () => askStart(t.dataset.t === 'g', t.dataset.key)); else askStart(t.dataset.t === 'g', t.dataset.key);
  }
});
window.addEventListener('message', e => {
  const d = e.data;
  if (d && d.dc === 'net' && !BOARD) { if (DCW.some(w => w.net && w.win === e.source)) netMsg(d); return; }
  if (d && d.dc === 'live') { const w = DCW.find(x => x.win === e.source); if (w && !w.done && Array.isArray(d.st)) liveSet(w.id, w.p, d.st); return; }
  if (!d || !['done', 'next', 'back', 'pick'].includes(d.dc)) return;
  const w = DCW.find(x => x.win === e.source); if (!w) return; // aus welchem Fenster kommt die Meldung
  if (d.dc === 'done') { if (w.done && w.net) return; gameStats(w.id, w.p, d); w.done = true; if (w.net) netStat(w.net.me, d); LS = d.ls; LD = d; setRes(w.isG, w.key, d.a, d.b); }
  else if (d.dc === 'back' && w.net) { closeNet(true); render(); }
  else if (d.dc === 'back') { // falsches Spiel: wird frei, Auswahl erscheint im Dartcounter selbst
    if (!w.done) S.seq = S.seq.filter(e => e.id !== w.id); w.id = null; w.p = []; save(); render();
    try { w.win.postMessage({dc: 'list', items: boardItems()}, '*'); } catch (x) {}
  } else if (d.dc === 'pick') {
    const it = boardItems().find(i => i.id === d.id);
    if (!it || it.busy) { try { w.win.postMessage({dc: 'list', items: boardItems()}, '*'); } catch (x) {} return; }
    openDC(d.id[0] === 'g', d.id.slice(2), w.win);
  }
  else if (w.isG === 's') { if (w.net) closeNet(); else { try { w.win.close(); window.focus(); } catch (x) {} } toTab(w.net ? 'online' : 'play'); }
  else { try { window.focus(); } catch (x) {} openPick({win: w.win}); } // "Nächstes Spiel" im Dartcounter-Fenster
});

// ---------- Name, Optionen, Statistik, Speichern ----------
function drawLink() { const e = $('lkbox'); if (!e || BOARD) return; const c = syCode(); e.innerHTML = (c ? `<span>Code für andere Laptops: <b>${c}</b></span>` : '<span>Schon auf einem anderen Laptop gespielt?</span>') + '<button data-d="link">Mit anderem Laptop verbinden</button>'; }
const BRAND = '/*@name*/', brandHTML = esc(BRAND).replace(/(\d+)$/, '<b>$1</b>'); // Name der App, steht nur in build.py
function setHead() { const t = H.view === 'hub' || TAB() !== 'tour' ? '' : S.name.trim() || SP().name; if (t) $('tname').textContent = t; else $('tname').innerHTML = brandHTML; $('tname').classList.toggle('wm', !t); document.title = t ? t + ' · ' + BRAND : BRAND + ' · CVJM Dettingen'; }
$('tn').oninput = e => { S.name = e.target.value; save(); setHead(); };
$('pw').onchange = e => { S.pw = +e.target.value; save(); };
$('lko').onchange = e => { S.lko = +e.target.value; save(); render(); };
function dropK() { Object.keys(S.mst).forEach(k => { if (k[0] === 'k') delete S.mst[k]; }); }

function statsHTML() {
  const P = {};
  Object.values(mstAll()).forEach(m => m.p.forEach((n, i) => {
    const x = P[n] = P[n] || {n, sp: 0, t: 0, z: 0, m: 0, h: 0}, q = m.st[i];
    x.sp++; x.t += q.t; x.z += q.n; x.m += q.m; x.h = Math.max(x.h, q.h);
  }));
  const L = Object.values(P).map(x => Object.assign(x, {avg: x.z ? x.t / x.z : 0})).sort((a, b) => b.avg - a.avg);
  const GL = Object.keys(S.mst).map(id => [id, tourStat(id)]).filter(x => x[1]).reverse();
  if (!L.length) return '<h3>Statistiken</h3><p style="margin:0;padding:12px 16px 16px;color:#6b6656">Noch keine Daten. Die Statistik entsteht, sobald Spiele mit dem Dartcounter gespielt werden.</p>';
  const best = (f, d) => { const m = Math.max(...L.map(f)); return m > 0 ? L.filter(x => f(x) === m).map(x => esc(x.n)).join(', ') + ' (' + (d ? m.toFixed(1) : m) + ')' : '–'; };
  return `<h3>Statistiken</h3><div class="tiles"><div><small>Bester Schnitt</small>${best(x => x.avg, 1)}</div><div><small>Meiste 180er</small>${best(x => x.m)}</div><div><small>Höchstes Finish</small>${best(x => x.h)}</div></div><table><thead><tr><th>#</th><th>Spieler</th><th title="Spiele mit dem Dartcounter">Sp</th><th title="Durchschnitt pro Aufnahme (3 Darts)">Ø</th><th title="Anzahl 180er">180</th><th title="Höchstes Finish">HF</th></tr></thead><tbody>${L.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x.n)}</td><td>${x.sp}</td><td><b>${x.avg.toFixed(1)}</b></td><td>${x.m}</td><td>${x.h || '–'}</td></tr>`).join('')}</tbody></table>` + (GL.length ? `<div class="gms mslist"><b>Gespielte Spiele</b>${GL.map(([id, g]) => msRow(id, g)).join('')}</div>` : '');
}

$('save').onclick = () => {
  const nm = (S.name || 'Dartturnier').replace(/[^\wäöüÄÖÜß -]+/g, '').trim().replace(/\s+/g, '-') || 'Dartturnier';
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(Object.assign({sport: H.sport}, S), null, 1)], {type: 'application/json'}));
  a.download = nm + '-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
$('load').onclick = () => $('lf').click();
$('lf').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    let d; try { d = JSON.parse(rd.result); if (!Array.isArray(d.players) || !d.phase) throw 0; } catch (x) { alert('Diese Datei ist kein gespeichertes Dartturnier.'); return; }
    if (!confirm('Gespeicherten Stand laden? Das aktuelle Turnier wird ersetzt.')) return;
    if (d.sport && SPORTS[d.sport]) H.sport = d.sport;
    S = Object.assign(DEF(), d); S.dc = Object.assign(DEF().dc, d.dc);
    closeDC(); save(); render();
  };
  rd.readAsText(f);
};

// ---------- Startseite, Unentschieden ----------
const okG = r => r && Number.isInteger(r.a) && Number.isInteger(r.b) && (r.a !== r.b || SP().draw);
const dp = () => S.pw === 1 ? 0.5 : 1;
$('hubgrid').onclick = e => { const b = e.target.closest('.hcard'); if (b) openSport(b.dataset.sp); };
$('home').onclick = goHub;
$('navhub').onclick = e => { e.preventDefault(); goHub(); };

// Logo: eingebaute Vorlage oder eigene Bilddatei (z. B. das offizielle CVJM-Logo)

function applyLogo() {
  let d = null; try { d = localStorage.getItem('cvjm-logo'); } catch (e) {}
  document.querySelectorAll('img[data-logo]').forEach(i => i.src = LOGO_DEF);
  if (d) document.querySelectorAll('img[data-logo]').forEach(i => i.src = d);
}
$('logobtn').onclick = () => $('logof').click();
$('logof').onchange = e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const rd = new FileReader();
  rd.onload = () => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 500 / (img.width || 500)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round((img.width || 500) * k)); c.height = Math.max(1, Math.round((img.height || 150) * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      try { localStorage.setItem('cvjm-logo', c.toDataURL('image/png')); } catch (x) {}
      applyLogo();
    };
    img.onerror = () => alert('Diese Datei konnte nicht als Bild gelesen werden.');
    img.src = rd.result;
  };
  rd.readAsDataURL(f);
};
applyLogo();

// ---------- Spieler nachmelden / ausscheiden ----------
const gone = n => !!n && S.wd.includes(n);
const aw = (a, b) => gone(a) && !gone(b) ? 'b' : gone(b) && !gone(a) ? 'a' : null; // Kampflos-Sieg

function pmHTML() {
  const ko = S.phase === 'ko';
  if (S.phase !== 'groups' && !ko) return '';
  const list = ko ? S.order.filter(Boolean) : S.groups.flat();
  let h = '<h3>Spieler ändern</h3>';
  if (ko) h += '<p style="margin:0;padding:12px 16px 0;color:#6b6656">Nachmelden geht in der KO-Runde nicht mehr. Wer ausscheidet, gibt sein Spiel kampflos ab, der Gegner kommt weiter.</p>';
  else {
    const sz = S.groups.map(g => g.length), mi = sz.indexOf(Math.min(...sz));
    const gsel = lg() ? '' : `<select class="pg" aria-label="Gruppe">${S.groups.map((g, i) => `<option value="${i}"${i === mi ? ' selected' : ''}>Gruppe ${String.fromCharCode(65 + i)} (${g.length})</option>`).join('')}</select>`;
    h += `<div class="pmadd"><input class="pn" type="text" maxlength="40" placeholder="Name des neuen Spielers" aria-label="Name des neuen Spielers">${gsel}<button class="red padd">Nachmelden</button></div>`;
  }
  return h + '<div class="gms">' + list.map(n => {
    const g = gone(n);
    return `<div class="am"><span class="${g ? 'gone' : ''}">${esc(n)}</span>${g ? (ko ? '<i>ausgeschieden</i>' : `<button data-wd="back" data-n="${esc(n)}">Zurück ins Turnier</button>`) : `<button data-wd="out" data-n="${esc(n)}">Ausscheiden</button>`}</div>`;
  }).join('') + '</div>';
}

function addLate(name, gi) {
  name = name.trim(); if (!name) return;
  if (S.players.some(p => p.toLowerCase() === name.toLowerCase())) { alert('Diesen Namen gibt es schon.'); return; }
  S.players.push(name);
  if (lg()) { // neue Spielpaarungen gegen Spieler mit den wenigsten Spielen
    const g = S.groups[0], idx = g.length, cnt = g.map((_, i) => S.fx.filter(f => f[0] === i || f[1] === i).length);
    g.push(name);
    const cand = shuffle(g.slice(0, idx).map((_, i) => i).filter(i => !gone(g[i]))).sort((a, b) => cnt[a] - cnt[b]).slice(0, Math.min(S.lgames, idx));
    const r0 = S.fx.reduce((m, f) => Math.max(m, f[2]), -1) + 1;
    cand.forEach((j, k) => S.fx.push([j, idx, r0 + k]));
  } else S.groups[gi].push(name);
  save(); render();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-wd],.padd'); if (!b) return;
  if (b.classList.contains('padd')) { const w = b.closest('.pmadd'), g = w.querySelector('.pg'); addLate(w.querySelector('.pn').value, g ? +g.value : 0); return; }
  const n = b.dataset.n;
  if (b.dataset.wd === 'out') { if (!confirm(n + ' scheidet aus? Offene Spiele werden kampflos für die Gegner gewertet.')) return; S.wd.push(n); }
  else S.wd = S.wd.filter(x => x !== n);
  save(); render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('pn')) e.target.closest('.pmadd').querySelector('.padd').click();
});

// ---------- Dartcounter-Format je Runde ----------
const RN = [['v', 'Vorrunde'], ['a', 'Achtelfinale und früher'], ['q', 'Viertelfinale'], ['h', 'Halbfinale'], ['f', 'Finale']];
function rounds() {
  if (!S.dc.rounds) { // aus den bisherigen Gesamt-Einstellungen übernehmen
    const b = legs => ({start: S.dc.start, legs, dout: S.dc.dout});
    S.dc.rounds = {v: b(S.dc.lg), a: b(S.dc.lk), q: b(S.dc.lk), h: b(S.dc.lk), f: b(S.dc.lf)};
  }
  return S.dc.rounds;
}
function drawDcRows() {
  const R = rounds(), opt = (vals, cur, lab) => vals.map(v => `<option value="${v}"${String(v) === String(cur) ? ' selected' : ''}>${lab ? lab(v) : v}</option>`).join('');
  $('dcrows').innerHTML = RN.map(([k, n]) => `<tr><th scope="row">${n}</th>`
    + `<td><select data-rk="${k}" data-f="start" aria-label="Punkte ${n}">${opt([301, 501, 701], R[k].start)}</select></td>`
    + `<td><select data-rk="${k}" data-f="dout" aria-label="Ausspielen ${n}">${opt([1, 0], R[k].dout ? 1 : 0, v => v ? 'Double-Out' : 'Single-Out')}</select></td>`
    + `<td><select data-rk="${k}" data-f="legs" aria-label="Legs ${n}">${opt([1, 2, 3, 4, 5, 6, 7], R[k].legs, v => 'Best of ' + (2 * v - 1))}</select></td></tr>`).join('');
}
$('dcrows').onchange = e => { const t = e.target, f = t.dataset.f; if (!f) return; rounds()[t.dataset.rk][f] = f === 'dout' ? t.value === '1' : +t.value; save(); };

function fmt(k) { const c = rounds()[k]; return `${c.start} · ${c.dout ? 'Double-Out' : 'Single-Out'} · Best of ${2 * c.legs - 1} ${c.legs === 1 ? 'Leg' : 'Legs'}`; }

// ---------- Schnitt (Ø) und Stechen bei Gleichstand ----------
function avgCell(x) {
  if (!SP().counter) return '';
  if (S.manual) return `<td><input class="avgi" type="number" step="0.01" min="0" data-n="${esc(x.n)}" value="${x.mav || ''}" placeholder="${x.calc ? x.calc.toFixed(1) : 'Ø'}" aria-label="Schnitt ${esc(x.n)}"></td>`;
  return `<td>${x.avg ? x.avg.toFixed(1) : '–'}</td>`;
}
document.addEventListener('change', e => {
  const t = e.target; if (!t.classList || !t.classList.contains('avgi')) return;
  const v = parseFloat(t.value);
  if (v > 0) S.mavg[t.dataset.n] = v; else delete S.mavg[t.dataset.n];
  save(); setTimeout(render, 0);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-tb]'); if (!b) return;
  S.tb[b.dataset.tb] = 1; delete S.tb[b.dataset.o]; save(); render();
});

// ---------- Offene Spiele, aufsteigend ab Gruppe A ----------
function pending() {
  const out = [];
  if (S.phase === 'groups') S.groups.forEach((pl, gi) => fixes(gi).forEach(([i, j]) => {
    const key = gi + ':' + i + ':' + j;
    if (!okG(S.gres[key]) && !gone(pl[i]) && !gone(pl[j])) out.push({id: 'g:' + key, isG: true, key, p: [pl[i], pl[j]], g: gi, gt: lg() ? 'Alle Spiele' : 'Gruppe ' + String.fromCharCode(65 + gi)});
  }));
  else if (S.phase === 'ko') { const R = compute(); R.forEach((ms, r) => ms.forEach((m, i) => {
    if (m.a && m.b && !m.bye && !m.w) out.push({id: 'k:' + r + '-' + i, isG: false, key: r + '-' + i, p: [m.a, m.b], g: r, gt: roundName(R.length - 1 - r, r)});
  })); }
  return out;
}
function busyNames() { // Spieler, die gerade spielen oder auf ihr iPad warten
  const s = new Set();
  DCW.filter(w => w.win && !w.win.closed && !w.done).forEach(w => w.p.forEach(n => s.add(n)));
  Object.values(SES).forEach(x => { if (x.mi && (x.st === 'run' || x.st === 'wait')) (x.mi.names || [x.mi.a, x.mi.b]).forEach(n => s.add(n)); });
  return s;
}
const streakBlocked = (n, seq) => { const l = seq.slice(-2); return l.length === 2 && l.every(e => e.p.includes(n)); }; // schon 2 Spiele in Folge

// ---------- Scheiben (iPads): Verbindung über Firebase Realtime Database ----------
// Jede Scheibe hat einen 4-stelligen Code (CODELEN). Unter /r/<code> liegen die Nachrichten zwischen Turnier-Rechner und Scheibe.
// Feste Schlüssel (list, start, hb_h, hb_b, end) werden überschrieben, alle anderen Nachrichten (join, pick, done) werden angehängt.
const FB = 'https://cvjm-dart-default-rtdb.europe-west1.firebasedatabase.app/r/', RID = Math.random().toString(36).slice(2), SEEN = new Set(), BOARD = /^#board/i.test(location.hash);
const ALIVE = 70000; // so lange gilt eine Gegenstelle ohne Lebenszeichen als verbunden
let SES = {}, MD = null, OV = null, BR = null, RST = '';
const CODELEN = 4; // Firebase-Regeln erlauben im Moment nur 4 Ziffern; nach Regel-Änderung auf 6 stellen
const rcode = n => { const A = n <= 6 ? '0123456789' : 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint32Array(n)); let s = ''; for (let i = 0; i < n; i++) s += A[r[i] % A.length]; return s[0] === '0' ? '1' + s.slice(1) : s; }; // Codes zufällig und lang genug, dass man sie nicht erraten kann
const boardURL = c => location.href.split('#')[0].split('?')[0] + '#board=' + c;
const stamp = m => JSON.stringify(Object.assign({from: RID, ts: {'.sv': 'timestamp'}}, m));
function rpost(code, m) { try { fetch(FB + code + '.json', {method: 'POST', body: stamp(m)}).catch(() => {}); } catch (e) {} }
// Ausgang: wichtige Nachrichten (Ergebnisse) werden gespeichert und nachgesendet, falls das WLAN kurz weg ist
const OBK = 'cvjm-outbox'; let OBX = []; try { OBX = JSON.parse(localStorage.getItem(OBK)) || []; } catch (e) {}
let OBUSY = false;
const obSave = () => { try { localStorage.setItem(OBK, JSON.stringify(OBX)); } catch (e) {} };
function rsafe(code, m, key) { OBX.push({code, key: key || '', body: stamp(m)}); obSave(); obFlush(); }
async function obFlush() {
  if (OBUSY || !OBX.length) return; OBUSY = true;
  try { while (OBX.length) { const o = OBX[0]; const r = await fetch(FB + o.code + (o.key ? '/' + o.key : '') + '.json', {method: o.key ? 'PUT' : 'POST', body: o.body}); if (!r.ok) break; OBX.shift(); obSave(); } } catch (e) {}
  OBUSY = false; if (typeof bdraw === 'function') bdraw();
}
setInterval(obFlush, 4000); window.addEventListener('online', obFlush);
const fixB = c => c[0] === '0'; // feste Scheibe: Code beginnt mit 0, bleibt immer gleich und wird nie gelöscht
function rput(code, key, m) { try { fetch(FB + code + '/' + key + '.json', {method: 'PUT', body: m === null ? 'null' : stamp(m)}).catch(() => {}); } catch (e) {} }
function rclear(code) { try { return fetch(FB + code + '.json', {method: 'DELETE'}).catch(() => {}); } catch (e) { return Promise.resolve(); } }
function rlisten(code, cb, st) { // Firebase-REST-Streaming (Server-Sent Events)
  const es = new EventSource(FB + code + '.json');
  const one = (k, m) => {
    if (!m || typeof m !== 'object' || m.from === RID) return;
    if (k[0] === '-') { if (SEEN.has(k)) return; SEEN.add(k); } // angehängte Nachricht nur einmal verarbeiten
    m._k = k; m._age = Date.now() - (+m.ts || 0); m._old = m._age > 30000; cb(m);
  };
  const on = ev => {
    let d; try { d = JSON.parse(ev.data); } catch (e) { return; }
    if (!d || d.data == null) return;
    if (d.path === '/') Object.keys(d.data).sort().forEach(k => one(k, d.data[k]));
    else { const p = d.path.split('/').filter(Boolean); if (p.length === 1) one(p[0], d.data); }
  };
  es.addEventListener('put', on); es.addEventListener('patch', on);
  es.addEventListener('cancel', () => { RST = 'kein Zugriff auf die Datenbank'; if (st) st(); });
  es.onopen = () => { RST = 'verbunden'; if (st) st(); };
  es.onerror = () => { RST = 'Verbindung wird gesucht …'; if (st) st(); };
  return es;
}

// ---------- Turnier-Rechner: Scheiben verwalten ----------
const SKEY = 'cvjm-ipad-ses';
const alive = x => x.seen && Date.now() - x.seen < ALIVE;
function bstate(x) { // Status einer Scheibe für die Anzeige
  if (!x.seen) return {c: 'wait', t: 'wartet auf Scan'};
  if (!alive(x)) return {c: 'off', t: 'keine Verbindung'};
  if (x.st === 'run' && x.mi) return {c: 'on', t: 'spielt ' + (x.mi.names || [x.mi.a, x.mi.b]).map(figName).join(' : ')};
  if (x.run) return {c: 'on', t: 'belegt: ' + (x.rp || []).map(figName).join(' : ')};
  return {c: 'on', t: 'verbunden, frei'};
}
function saveSes() {
  if (BOARD) return;
  const o = {}; Object.entries(SES).forEach(([c, x]) => { o[c] = {st: x.st, mi: x.mi, name: x.name, seen: x.seen || 0, dev: x.dev || ''}; });
  try { if (Object.keys(o).length) localStorage.setItem(SKEY, JSON.stringify({sport: H.sport, tid: S.tid, ses: o})); else localStorage.removeItem(SKEY); } catch (e) {}
}
function restoreSes() {
  let d = null; try { d = JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) {}
  if (!d || d.sport !== H.sport || !d.ses) return;
  Object.entries(d.ses).forEach(([c, x]) => {
    if (SES[c]) return;
    const run = x.st === 'run' && x.mi && d.tid === S.tid; // Spiel aus einem anderen Turnier nicht weiterführen
    SES[c] = {st: run ? 'run' : 'idle', mi: run ? x.mi : null, name: x.name || 'Scheibe', seen: x.seen || 0, dev: x.dev || '', list: '', es: null, fix: fixB(c)};
    SES[c].es = rlisten(c, m => onSes(c, m), () => drawModal());
  });
}
function newBoard() {
  let c; do { c = rcode(CODELEN); } while (SES[c] || c === S.bk || c === syCode());
  const used = Object.values(SES).map(x => +(String(x.name).match(/\d+$/) || [0])[0]);
  let n = 1; while (used.includes(n)) n++;
  SES[c] = {st: 'idle', mi: null, name: 'Scheibe ' + n, seen: 0, list: '', es: null};
  rclear(c).then(() => { if (SES[c] && !SES[c].es) SES[c].es = rlisten(c, m => onSes(c, m), () => drawModal()); }); // alte Nachrichten unter diesem Code löschen
  saveSes();
  return c;
}
function addFixed(c) { // feste Scheibe auf diesem Gerät merken
  if (SES[c]) return;
  const used = Object.values(SES).map(x => x.name); let n = 1; while (used.includes('Scheibe ' + n)) n++;
  SES[c] = {st: 'idle', mi: null, name: 'Scheibe ' + n, seen: 0, list: '', es: null, fix: true};
  SES[c].es = rlisten(c, m => onSes(c, m), () => drawModal()); saveSes();
}
function removeBoard(c) {
  const x = SES[c]; if (!x) return;
  if (x.es) x.es.close();
  if (x.fix) { delete SES[c]; saveSes(); return; } // die Scheibe selbst läuft weiter
  rput(c, 'end', {t: 'end'}); setTimeout(() => rclear(c), 4000); // Scheibe zuerst informieren, dann aufräumen
  delete SES[c]; saveSes();
}
function closeRelay() { Object.keys(SES).forEach(removeBoard); SES = {}; MD = null; OV = null; saveSes(); if ($('mdl')) $('mdl').hidden = true; if ($('ovl')) $('ovl').hidden = true; }
function reapBoards() { // Ergebnis von Hand eingetragen oder Spiel nicht mehr offen: Scheibe und Fenster freigeben
  if (BOARD || (S.phase !== 'groups' && S.phase !== 'ko')) return;
  const open = new Set(pending().map(m => m.id)), gone0 = id => id && id[0] !== 's' && !open.has(id);
  Object.entries(SES).forEach(([c, x]) => { if (x.mi && (x.st === 'run' || x.st === 'wait') && gone0(x.mi.id)) {
    x.st = 'idle'; x.mi = null; x.list = ''; saveSes(); rput(c, 'start', null);
    rput(c, 'msg', {t: 'msg', text: 'Das Ergebnis wurde am Turnier-Rechner eingetragen. Bitte das nächste Spiel wählen.', stop: true}); } });
  DCW.forEach(w => { if (!w.done && gone0(w.id) && w.win && !w.win.closed) { w.done = true; try { w.win.close(); } catch (e) {} } });
  if (MD && MD.k === 'start' && MD.mi && gone0(MD.mi.id)) MD = null;
}
function freeBoards() { // Phasenwechsel: laufende Spiele auf den Scheiben beenden
  Object.entries(SES).forEach(([c, x]) => { if (x.st === 'run' && x.mi && x.mi.isG !== 's') { x.st = 'idle'; x.mi = null; rput(c, 'start', null); rput(c, 'msg', {t: 'msg', text: 'Das Spiel wurde am Turnier-Rechner beendet (neue Turnierphase).', stop: true}); } });
  saveSes();
}
function sendStart(c, mi) {
  const x = SES[c]; if (!x) return false;
  const cur = x.st === 'run' && x.mi ? x.mi.names || [x.mi.a, x.mi.b] : x.run ? x.rp || [] : null;
  if (x.fix && cur && alive(x) && !confirm(`Auf ${x.name} läuft gerade ${cur.join(' gegen ')}. Dieses Spiel beenden und das neue starten?`)) return false;
  x.mi = mi; x.st = 'run'; x.t0 = Date.now(); x.v = null; saveSes(); logStart(mi);
  rput(c, 'start', {t: 'start', id: mi.id, tid: S.tid, p: mi.names || [mi.a, mi.b], cfg: mi.cfg}); render(); return true;
}
function boardItems() { // offene Spiele für die Auswahl auf der Scheibe
  const busy = busyNames();
  return pending().map(m => ({id: m.id, p: m.p, gt: m.gt, g: m.g, busy: m.p.some(n => busy.has(n)), sk: m.p.find(n => streakBlocked(n, S.seq)) || ''}));
}
function syncBoards() { // Spielliste an alle Scheiben schicken, wenn sie sich geändert hat
  if (BOARD || H.view !== 'sport' || !SP().counter) return;
  const cs = Object.keys(SES); if (!cs.length) return;
  const items = boardItems(), body = JSON.stringify([S.phase, S.name, items]);
  const tour = S.phase === 'groups' || S.phase === 'ko';
  cs.forEach(c => { const x = SES[c]; if (x.list === body || (x.fix && !tour)) return; x.list = body; rput(c, 'list', {t: 'list', tid: S.tid, phase: S.phase, title: S.name.trim() || SP().name, items}); });
}
function onFix(c, x, m) { // Besonderheiten der festen Scheibe: mehrere Handys können sie kennen; true = erledigt
  if (m.t === 'hb' && m._age < ALIVE) {
    x.run = m.run || ''; x.rp = m.p || []; if (!x.run) x.v = null;
    const id = x.mi && x.mi.id; // Spiel ist dort weg: kurz warten, das Ergebnis kommt oft einen Augenblick später
    if (x.st === 'run' && id && x.run !== id && Date.now() - (x.t0 || 0) > 12000) setTimeout(() => { if (SES[c] !== x || x.st !== 'run' || !x.mi || x.mi.id !== id || x.run === id) return; x.st = 'idle'; x.mi = null; saveSes(); if (OV && OV.k === 'rc' && OV.c === c) OV = null; render(); }, 5000);
    return false;
  }
  if (m.t === 'done') { // Ergebnis liegt bereit, auch wenn das Handy zwischendurch aus war
    const id = String(m.id), s = id[0] === 's', key = id.slice(2);
    if (s ? !S.sgs[key] : m.tid !== S.tid) return true;
    const mi = s ? (S.sgs[key].done ? null : matchInfo('s', key)) : pending().some(q => q.id === id) ? matchInfo(id[0] === 'g', key) : null;
    if (x.mi && x.mi.id === id) { x.st = 'idle'; x.mi = null; x.v = null; saveSes(); }
    if (mi) { x.last = {id, p: mi.names || [mi.a, mi.b], ls: m.ls || [m.a, m.b]}; if (s && S.sgs[key].net) netStat(S.sgs[key].net.me, m); gameStats(id, x.last.p, m); LS = m.ls; LD = m; setRes(mi.isG, mi.key, m.a, m.b); }
    rput(c, m._k, null); return true;
  }
  if (m.t === 'pick') { if (m._old || m.h !== RID) return true; rput(c, m._k, null); return false; }
  return false;
}
function onSes(c, m) { // Meldungen von der Scheibe
  const x = SES[c]; if (!x) return;
  if (m.t === 'ad') { const a = adState(x); if (m._age < ALIVE) { x.ad = m.ok ? Date.now() - Math.max(0, m._age) : 0; x.aw = m.ok && m.w ? x.ad - m.w * 1000 : 0; } if (a !== adState(x)) adDraw(); return; } // Scheibenbox
  const was = alive(x);
  if (m._k === 'hb_h') return; // Lebenszeichen eines anderen Handys oder Rechners
  if (m.t === 'view') { if (m._age < 6 * 3600e3 && m.v && (!x.mi || m.id === x.mi.id)) { x.v = m.v; x.vid = m.id; x.vp = m.p || []; if (OV && OV.k === 'rc' && OV.c === c) drawModal(); else if (TAB() === 'home' && !OV && !MD && H.view === 'sport') drawStart(); } return; }
  if (x.fix && onFix(c, x, m)) return;
  if (!x.fix && m.dev && !m._old) { // jede Scheibe (jedes iPad) hat ihren eigenen Code
    if (!x.dev || (!was && m.t === 'join')) { x.dev = m.dev; saveSes(); }
    else if (x.dev !== m.dev) { if (m.t === 'join' || m.t === 'pick') rput(c, 'msg', {t: 'msg', text: '', kick: m.dev}); return; }
  }
  if (m.t === 'hb' || m.t === 'join') {
    if (m._age < ALIVE) x.seen = Math.max(x.seen || 0, Date.now() - Math.max(0, m._age));
    if (m.t === 'join' && !m._old) { x.list = ''; syncBoards(); }
    if (!was && alive(x)) { x.list = ''; syncBoards(); saveSes(); render(); return; }
    drawModal(); return;
  }
  if (m.t === 'pick' && !m._old) {
    x.seen = Date.now();
    const it = boardItems().find(i => i.id === m.id);
    if (x.st === 'run' && x.mi) { rput(c, 'msg', {t: 'msg', text: 'Auf dieser Scheibe läuft schon ein Spiel.'}); return; }
    if (!it || it.busy) { rput(c, 'msg', {t: 'msg', text: 'Dieses Spiel ist nicht mehr frei. Bitte ein anderes wählen.'}); x.list = ''; syncBoards(); return; }
    const mi = matchInfo(it.id[0] === 'g', it.id.slice(2)); if (mi) sendStart(c, mi);
    return;
  }
  if (m.t === 'drop' && !m._old && x.st === 'run' && x.mi && x.mi.id === m.id) { // falsches Spiel auf der Scheibe gewählt
    x.seen = Date.now(); S.seq = S.seq.filter(e => e.id !== m.id); save();
    x.st = 'idle'; x.mi = null; saveSes(); rput(c, 'start', null); x.list = ''; syncBoards(); render(); return;
  }
  if (m.t === 'live' && !m._old && x.st === 'run' && x.mi && m.id === x.mi.id && m.tid === S.tid && Array.isArray(m.st)) { liveSet(m.id, x.mi.names || [x.mi.a, x.mi.b], m.st); return; }
  if (m.t === 'done' && x.st === 'run' && x.mi && m.id === x.mi.id && (m.tid === S.tid || m.id[0] === 's')) {
    x.seen = Date.now();
    gameStats(m.id, x.mi.names || [x.mi.a, x.mi.b], m);
    const mi = x.mi; x.last = {id: m.id, p: mi.names || [mi.a, mi.b], ls: m.ls || [m.a, m.b]}; x.st = 'idle'; x.mi = null; x.v = null; saveSes(); rput(c, 'start', null);
    LS = m.ls; LD = m; setRes(mi.isG, mi.key, m.a, m.b); return;
  }
}
setInterval(() => { // Lebenszeichen an die Scheiben, Statusanzeige aktuell halten
  if (BOARD) return;
  Object.keys(SES).forEach(c => rput(c, 'hb_h', {t: 'hb'}));
}, 25000);
let LASTST = '';
setInterval(() => { if (BOARD) return; const s = Object.values(SES).map(x => bstate(x).c + adState(x)).join(); if (s !== LASTST) { LASTST = s; adDraw(); } }, 5000);

// ---------- Vollbild und Bildschirm wach halten ----------
const isFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const FSAPI = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
function toggleFS(on) {
  const d = document, e = d.documentElement;
  try {
    if (on === undefined) on = !isFS();
    if (on && !isFS()) { const r = (e.requestFullscreen || e.webkitRequestFullscreen); if (r) { const p = r.call(e); if (p && p.catch) p.catch(() => {}); } }
    else if (!on && isFS()) (d.exitFullscreen || d.webkitExitFullscreen).call(d);
  } catch (x) {}
}
let WL = null;
async function wakeLock() { try { if ('wakeLock' in navigator && !WL) { WL = await navigator.wakeLock.request('screen'); WL.addEventListener('release', () => { WL = null; }); } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && BOARD && BR) wakeLock(); });
document.addEventListener('fullscreenchange', () => { drawModal(); if (BOARD) bdraw(); });
document.addEventListener('webkitfullscreenchange', () => { drawModal(); if (BOARD) bdraw(); });

// ---------- Fenster: Spiel starten, Nächstes Spiel wählen, QR-Code, Einstellungen ----------
function askStart(isG, key) { // Spiel öffnen: hier im Fenster oder auf einer verbundenen Scheibe
  const mi = matchInfo(isG, key); if (!mi) return;
  const ex = DCW.find(w => w.id === mi.id && w.win && !w.win.closed); if (ex) { ex.win.focus(); return; }
  // ohne Zwischenabfrage: auf die erste freie Scheibe, sonst direkt hier im Fenster
  const fr = c => SES[c].st !== 'run' && !SES[c].run && alive(SES[c]), K = Object.keys(SES), free = K.find(fr) || K.find(c => SES[c].fix && alive(SES[c]));
  if (free) { if (sendStart(free, mi) && SES[free] && (SES[free].fix || TAB() === 'play')) { OV = {k: 'rc', c: free}; drawModal(); } return; }
  const off = K.find(c => SES[c].fix); if (off && !confirm(SES[off].name + ' ist gerade nicht erreichbar. Läuft der Pi oder das iPad an der Scheibe?\n\nSpiel stattdessen hier auf diesem Gerät öffnen?')) return;
  openDC(isG, key);
}
function openPick(target) { DOCKC = false; MD = {k: 'pick', target, g: null}; drawModal(); }
function openQR(c) { OV = {k: 'qr', code: c || newBoard()}; drawModal(); }
function openSet() { OV = {k: 'set'}; drawModal(); }
const dot = c => `<i class="dot ${c}" aria-hidden="true"></i>`;
function startHTML() {
  const mi = MD.mi, free = Object.entries(SES).filter(([, x]) => x.st !== 'run' && alive(x));
  return `<h3>Spiel starten</h3><div style="padding:12px 16px 16px"><p style="margin:0 0 2px;font-size:19px"><b>${esc((mi.names || [mi.a, mi.b]).join(' : '))}</b></p><p style="margin:0 0 12px;color:#6b6656">${esc(mi.fmtTxt || fmt(mi.rk))}</p>`
    + free.map(([c, x]) => `<button class="red full" data-m="ses" data-c="${c}">${dot('on')} Auf ${esc(x.name)} spielen</button>`).join('')
    + `<button class="${free.length ? '' : 'red '}full" data-m="local">Hier im Fenster spielen</button>`
    + (free.length ? '' : '<p style="margin:10px 0 0;color:#6b6656;font-size:14px">Keine freie Scheibe verbunden.</p>')
    + '<button class="full" data-d="qr">Neue Scheibe verbinden</button>'
    + '<button class="ghost full" style="color:var(--ink);box-shadow:inset 0 0 0 2px rgba(27,26,23,.3)" data-m="close">Abbrechen</button></div>';
}
function pickHTML() {
  const P = pending(), busy = busyNames(), gs = [];
  P.forEach(m => { if (!gs.some(g => g.g === m.g)) gs.push({g: m.g, t: m.gt}); });
  const tc = MD.target && MD.target.code && SES[MD.target.code];
  let h = `<h3>Nächstes Spiel wählen${tc ? ' für ' + esc(tc.name) : ''}</h3><div style="padding:12px 16px 16px">`;
  if (!P.length) h += S.phase !== 'groups' && S.phase !== 'ko' ? '<p>Gerade läuft kein Turnier. Unter „Spielen“ kannst du ein einzelnes Spiel starten.</p>' : '<p>Es gibt kein offenes Spiel mehr.</p>';
  else {
    h += `<b>1. ${S.phase === 'ko' ? 'Runde' : 'Gruppe'} wählen</b><div>` + gs.map(g => `<button class="mchip${MD.g === g.g ? ' on' : ''}" data-m="grp" data-g="${g.g}">${esc(g.t)} (${P.filter(m => m.g === g.g).length} offen)</button>`).join('') + '</div>';
    if (MD.g !== null) h += '<b style="display:block;margin-top:14px">2. Spiel wählen</b>' + P.filter(m => m.g === MD.g).map(m => {
      const bz = m.p.some(n => busy.has(n)), sk = m.p.find(n => streakBlocked(n, S.seq));
      return `<button class="mrow" data-m="go" data-id="${esc(m.id)}"${bz ? ' disabled' : ''}><span>${esc(m.p[0])} : ${esc(m.p[1])}</span><small>${bz ? 'läuft gerade' : sk ? '3. Spiel in Folge: ' + esc(sk) : ''}</small></button>`;
    }).join('');
  }
  return h + '<button class="ghost full" style="margin-top:14px;color:var(--ink);box-shadow:inset 0 0 0 2px rgba(27,26,23,.3)" data-m="close">Schließen</button></div>';
}
function qrSVG(text) {
  try {
    const q = qrcode(0, 'M'); q.addData(text); q.make();
    const n = q.getModuleCount(), b = 4; let p = '';
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) p += `M${c + b},${r + b}h1v1h-1z`;
    return `<svg class="qr" viewBox="0 0 ${n + 2 * b} ${n + 2 * b}" shape-rendering="crispEdges" role="img" aria-label="QR-Code"><rect width="100%" height="100%" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
  } catch (e) { return '<p>QR-Code konnte nicht erzeugt werden.</p>'; }
}
function boardRows(withQR) {
  const run = S.phase === 'groups' || S.phase === 'ko';
  const rows = Object.entries(SES).map(([c, x]) => {
    const s = bstate(x);
    return `<div class="brow ${s.c}">${dot(s.c)}<span><b>${esc(x.name)}</b> <small>Code ${c}${x.ad && Date.now() - x.ad < ALIVE ? ' · Automatik' : ''}</small><br><small>${esc(s.t)}</small></span>`
      + (withQR ? `<button data-d="qr" data-c="${c}">QR</button>` : '')
      + (alive(x) && x.v && x.st === 'run' ? `<button data-d="rc" data-c="${c}">Fernbedienung</button>` : alive(x) && x.st !== 'run' && run ? `<button data-d="pickses" data-c="${c}">Spiel</button>` : '')
      + `<button class="rm" data-d="rm" data-c="${c}" title="Verbindung trennen">Trennen</button></div>`;
  });
  return rows.join('') || '<i>Noch keine Scheibe verbunden.</i>';
}
function ovHTML() {
  if (OV.k === 'qr') {
    const c = OV.code, x = SES[c]; if (!x) { OV = null; return ''; }
    const s = bstate(x), url = boardURL(c);
    return `<h3>${esc(x.name)} verbinden</h3><div class="ovb">`
      + (s.c === 'on' ? `<div class="qrdone">✓</div><p style="margin:0;font-weight:700">${esc(x.name)} ist verbunden. Für das nächste iPad bitte einen neuen QR-Code öffnen.</p>` : `<div class="qrbox">${qrSVG(url)}</div>`)
      + `<p class="cst ${s.c}">${dot(s.c)} ${s.c === 'on' ? '✓ Verbunden!' : s.c === 'off' ? 'Verbindung unterbrochen' : 'Warte auf die Scheibe …'}</p>`
      + `<p style="margin:0">Mit der iPad-Kamera scannen. Oder auf dem iPad <b>${esc(url.replace(/#board=\d+$/, '#board'))}</b> öffnen und den Code eingeben:</p>`
      + `<div class="codebox"><small>Code</small><b>${c}</b></div>`
      + `<div class="ovbtn"><button class="${s.c === 'on' ? '' : 'red'}" data-d="ovclose">Fertig</button><button class="${s.c === 'on' ? 'red' : ''}" data-d="qrnew">Nächste Scheibe verbinden</button>${x.seen ? '' : `<button class="ghost" data-d="rm" data-c="${c}">Abbrechen</button>`}</div></div>`;
  }
  if (OV.k === 'figs') return figsHTML(); if (OV.k === 'rc') return rcHTML(OV.c); if (OV.k === 'inv') return invHTML(); if (OV.k === 'prof') return profHTML(); if (OV.k === 'brd') return brdHTML();
  const run = TAB() === 'tour' && (S.phase === 'groups' || S.phase === 'ko'), tour = TAB() === 'tour', sec = t => `<b class="osec">${t}</b>`;
  const tog = (k, t, body) => `<button class="otog" data-d="tog" data-k="${k}" aria-expanded="${!!OV[k]}">${OV[k] ? '▾' : '▸'} ${t}</button>` + (OV[k] ? body : '');
  const back = S.phase === 'groups' ? (!lg() && S.assign === 'manual' ? 'Zurück zur Einteilung' : 'Zurück zur Spielerliste') : S.phase === 'ko' ? 'Zurück zu den Gruppen' : '';
  const bid = {groups: 'gback', ko: 'kback'}[S.phase];
  const info = S.phase === 'groups' ? $('ginfo').textContent : S.phase === 'ko' ? $('khint').textContent : '';
  return '<h3>Einstellungen</h3><div class="ovb">'
    + (SP().counter ? sec('Dartscheiben / iPads') + `<div class="blist2">${boardRows(true)}</div>`
      + '<div class="ovbtn"><button class="red" data-d="brd">Scheibe verbinden</button></div>'
      + `<p class="osmall">${dot(RST === 'verbunden' ? 'on' : Object.keys(SES).length ? 'off' : 'wait')} Datenbank: ${esc(RST || '–')} · Firebase, braucht Internet</p>` : '')
    + (run ? tog('pm', 'Spieler nachmelden oder ausscheiden', `<div class="gcard pmin">${pmHTML()}</div>`) : '')
    + (run ? sec('Ergebnisse') + `<label class="ochk"><input type="checkbox" data-d="man"${S.manual || !SP().counter ? ' checked' : ''}${SP().counter ? '' : ' disabled'}> Ergebnisse von Hand eintragen (ohne Dartcounter)</label>` : '')
    + (tour ? tog('rk', 'Platzierung und Gleichstand', rkHTML()) : '')
    + (run ? sec('Siegerehrung & Urkunden') + cerHTML() : '')
    + (tour ? tog('sim', 'Testlauf simulieren', simHTML()) : '')
    + (run && SP().counter ? tog('st', 'Statistiken', `<div class="gcard pmin">${statsHTML()}</div>`) : '')
    + (info ? tog('rg', 'Regeln: wer kommt weiter?', `<p class="osmall">${esc(info)}</p>`) : '')
    + sec('Turnier') + '<div class="ovbtn">'
    + '<button data-d="proxy" data-t="save">Speichern</button><button data-d="proxy" data-t="load">Laden</button>'
    + (run ? '<button data-d="print">Drucken</button>' : '') + '</div>'
    + '<div class="ovbtn">' + (back && run ? `<button data-d="proxy" data-t="${bid}">↩ ${back}</button>` : '') + '<button data-d="proxy" data-t="home">← Alle Sportarten</button></div>'
    + (S.players.length ? sec('Spieler umbenennen') + `<div class="ovbtn rnrow"><select id="rnsel">${S.players.slice().sort((a, b) => a.localeCompare(b)).map(n => `<option>${esc(n)}</option>`).join('')}</select><input id="rnnew" maxlength="24" placeholder="Neuer Name" autocomplete="off"><button data-d="ren">Umbenennen</button></div>${SP().counter ? '<div class="ovbtn"><button data-d="figs">Figuren ändern</button></div>' : ''}` : '') + sec('Statistik') + '<div class="ovbtn"><button class="red" data-d="stats">Statistik ansehen</button></div>' + sec('Andere Laptops') + `<p class="osmall">${dot(SY.st === 'ok' ? 'on' : SY.st === 'err' ? 'off' : 'wait')} ${syCode() ? `Spielernamen und gespielte Spiele werden abgeglichen. Auf dem anderen Laptop diesen Code eingeben: <b>${syCode()}</b>` : 'Hier kannst du Spielernamen und gespielte Spiele von einem anderen Laptop holen.'}</p><div class="ovbtn"><button data-d="link">Mit anderem Laptop verbinden …</button></div>` + sec('Cloud-Sicherung') + `<p class="osmall">${dot(CB.st === 'ok' ? 'on' : CB.st === 'err' ? 'off' : 'wait')} ${S.bk ? `Automatisch gesichert unter Code <b>${S.bk}</b>` : 'Wird nach der ersten Änderung automatisch gesichert'}${CB.at ? ' · zuletzt ' + new Date(CB.at).toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'}) : ''}${CB.st === 'err' ? ' · gerade kein Internet, wird wiederholt' : ''}</p><div class="ovbtn"><button data-d="cbload">Aus Cloud laden …</button></div>`
    + sec('Anzeige') + `<div class="ovbtn"><button class="red" data-d="design">Design ändern</button><button data-d="fs">${isFS() ? 'Vollbild beenden' : 'Vollbild'}</button></div>`
    + '<div class="ovbtn" style="margin-top:8px"><button class="ghost" style="color:var(--ink);box-shadow:inset 0 0 0 2px rgba(27,26,23,.3)" data-d="ovclose">Schließen</button></div></div>';
}
// ---------- Cloud-Sicherung: Turnierstand automatisch in Firebase (unter einem eigenen Code) ----------
var CB = {st: '', at: 0, t: 0};
function cloudSave() {
  try { if (BOARD || H.view !== 'sport') return; } catch (e) { return; } // BOARD ist beim Laden evtl. noch nicht gesetzt
  syncSoon(); if (!S.players.length) return;
  clearTimeout(CB.t); CB.t = setTimeout(cloudPush, 1500);
}
async function cloudPush() {
  if (!S.bk) { let c; do { c = rcode(CODELEN); } while (SES[c]); S.bk = c; try { localStorage.setItem(keyOf(H.sport), JSON.stringify(S)); } catch (e) {} }
  try {
    const r = await fetch(FB + S.bk + '/backup.json', {method: 'PUT', body: stamp({t: 'backup', sport: H.sport, name: S.name || '', s: JSON.stringify(S), a: JSON.stringify(arcGet())})});
    CB.st = r.ok ? 'ok' : 'err'; if (r.ok) CB.at = Date.now();
  } catch (e) { CB.st = 'err'; }
  if (OV && OV.k === 'set') drawModal();
  drawLink(); syncSoon();
}
setInterval(() => { if (CB.st === 'err') cloudSave(); }, 30000); // ohne Netz: alle 30 s neu versuchen
async function cloudLoad() {
  const code = (prompt('Code der Cloud-Sicherung (steht im Einstellungsmenü des alten Rechners):', S.bk || '') || '').trim().toUpperCase();
  if (!/^(\d{4}|[A-Z0-9]{8})$/.test(code)) { if (code) alert('Bitte den Code genau so eingeben, wie er im Einstellungsmenü steht.'); return; }
  let d = null; try { d = await (await fetch(FB + code + '/backup.json')).json(); } catch (e) {}
  if (!d || !d.s) { alert('Unter Code ' + code + ' ist keine Sicherung gespeichert (oder kein Internet).'); return; }
  if (d.sport !== H.sport) { alert('Diese Sicherung gehört zum ' + (SPORTS[d.sport] ? SPORTS[d.sport].name : d.sport) + '. Bitte dort öffnen.'); return; }
  const when = new Date(d.ts).toLocaleString('de-DE', {dateStyle: 'short', timeStyle: 'short'});
  if (!confirm('Turnier „' + (d.name || SP().name) + '“ vom ' + when + ' laden? Der Stand auf diesem Rechner wird ersetzt.')) return;
  try { if (d.a) arcMerge(JSON.parse(d.a)); } catch (e) {} freeBoards(); S = mig(Object.assign(DEF(), JSON.parse(d.s))); S.dc = Object.assign(DEF().dc, S.dc); S.bk = code; save(); OV = null; render();
}
// ---------- Abgleich zwischen Laptops: Spielernamen, freie Spiele und Statistik-Archiv (nicht das laufende Turnier) ----------
// Alle Geräte mit demselben Code führen ihre Daten zusammen. Jedes behält alles lokal, daher heilen sich Überschneidungen beim nächsten Abgleich.
var SY = {st: '', t: 0, busy: false, dirty: true};
const syKey = () => 'cvjm-sync-' + H.sport, sySort = o => Object.fromEntries(Object.keys(o).sort().map(k => [k, o[k]]));
function syLoad() { // k: Code, v: zuletzt gesehener Stand, l: zuletzt bekannte Namen, n: Name -> [Zeit, da?], r: Umbenennungen, c: Archiv gelöscht [Zeit, bis]
  let m = {}; try { m = JSON.parse(localStorage.getItem(syKey())) || {}; } catch (e) {}
  return Object.assign({k: '', v: '', l: [], n: {}, r: [], c: [0, 0]}, m);
}
function sySave(m) { try { localStorage.setItem(syKey(), JSON.stringify(m)); } catch (e) {} }
function syCode() { try { return syLoad().k || S.bk || ''; } catch (e) { return ''; } }
function syTrack(M) { // was hat sich auf diesem Gerät an der Namensliste geändert?
  if (S.demo) return; // Testlauf-Namen nicht verteilen
  const t = Date.now(); S.players.forEach(p => { if (!M.l.includes(p)) M.n[p] = [t, 1]; });
  if (SP().counter) S.players.forEach(p => { const k = nkey(p), f = figOf(p); M.n['fig,' + k] = [(S.emt || {})[k] || 0, 0, f]; }); // Figuren reisen in der Namensliste mit, als „nicht da“, damit ältere Versionen sie überlesen. Ein Komma kommt in keinem Namen vor
  M.l.forEach(p => { if (!S.players.includes(p)) M.n[p] = [t, 0]; }); M.l = S.players.slice();
}
const syPick = (x, y, t) => { // gleiches Spiel auf zwei Geräten: auf allen Geräten gewinnt derselbe Stand
  if (!x || !y) return x || y; const a = JSON.stringify(x), b = JSON.stringify(y); if (a === b) return x;
  const d = (t(x) || 0) - (t(y) || 0) || a.length - b.length; return d ? (d > 0 ? x : y) : a > b ? x : y;
};
function syMine(M) {
  const g = {}; Object.entries(S.sgs || {}).forEach(([k, v]) => { if (v.done && v.ls) { const q = singleStat(k); g[k] = Object.assign({}, v, q && q.st && !v.st ? {st: q.st} : {}); } });
  const a = arcGet(); return {n: M.n, r: M.r, c: M.c, g, a: {g: a.g, t: a.t}};
}
function syMerge(A, B) {
  const un = (x, y, t) => { const r = {}; new Set(Object.keys(x || {}).concat(Object.keys(y || {}))).forEach(k => { r[k] = syPick((x || {})[k], (y || {})[k], t); }); return r; };
  const R = {n: un(A.n, B.n, v => v[0] + v[1] / 2), c: syPick(A.c, B.c || [0, 0], v => v[0])};
  R.r = [...new Set((A.r || []).concat(B.r || []).map(x => JSON.stringify(x)))].map(x => JSON.parse(x)).sort((x, y) => x[0] - y[0] || (x[1] < y[1] ? -1 : 1));
  const nm = (n, ts) => { R.r.forEach(([t, o, w]) => { if (ts < t && nkey(n) === nkey(o)) n = w; }); return n; }; // Umbenennungen auch in älteren Spielen anderer Geräte
  const fix = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, f(k, v)]));
  const fg = x => fix(x, (k, v) => Object.assign({}, v, {names: v.names.map(n => nm(n, +k))})), fa = x => fix(x, (k, v) => Object.assign({}, v, {p: v.p.map(n => nm(n, v.ts))})), ft = x => fix(x, (k, v) => Object.assign({}, v, {list: (v.list || []).map(p => Object.assign({}, p, {n: nm(p.n, v.ts)}))}));
  const cut = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v.ts > R.c[1]));
  R.g = un(fg(A.g), fg(B.g), () => 0); const x = A.a || {}, y = B.a || {};
  R.a = {g: arcSlim(cut(un(fa(x.g), fa(y.g), v => v.ts))), t: cut(un(ft(x.t), ft(y.t), v => v.ts))};
  return R;
}
const syStr = d => JSON.stringify({n: sySort(d.n || {}), r: d.r || [], c: d.c || [0, 0], g: sySort(d.g || {}), a: {g: sySort((d.a || {}).g || {}), t: sySort((d.a || {}).t || {})}});
function syApply(R, M) { // zusammengeführten Stand auf diesem Gerät übernehmen; true, wenn sich etwas geändert hat
  const now = () => JSON.stringify([S.players, S.sgs, S.players.map(p => (S.emo || {})[nkey(p)])]) + JSON.stringify(sySort(arcGet().g)), was = now();
  M.n = R.n; M.r = R.r; M.c = R.c;
  Object.entries(R.n).forEach(([k, v]) => { if (!k.startsWith('fig,') || !figOk(v[2])) return; k = k.slice(4); (S.emo = S.emo || {})[k] = v[2]; if (v[0]) (S.emt = S.emt || {})[k] = v[0]; });
  Object.entries(R.g).forEach(([k, v]) => { S.sgs[k] = v; });
  if (!S.demo && (S.phase === 'setup' || S.phase === 'single')) { // im laufenden Turnier bleibt die Spielerliste, wie sie ist
    const sel = (S.sel || []).map(i => S.players[i]), P = S.players.filter(p => !R.n[p] || R.n[p][1]);
    Object.keys(R.n).filter(p => R.n[p][1]).sort((a, b) => R.n[a][0] - R.n[b][0]).forEach(p => { if (P.length < 100 && !P.some(q => q.toLowerCase() === p.toLowerCase())) P.push(p); });
    S.players = P; S.sel = sel.map(n => P.indexOf(n)).filter(i => i >= 0); M.l = P.slice();
  }
  try { localStorage.setItem(ARK(), JSON.stringify(R.a)); localStorage.setItem(keyOf(H.sport), JSON.stringify(S)); } catch (e) {}
  return was !== now();
}
function syncSoon() { SY.dirty = true; clearTimeout(SY.t); SY.t = setTimeout(syncRun, 1500); }
async function syncRun() {
  if (BOARD || H.view !== 'sport' || SY.busy || document.getElementById('pwgate')) return;
  const sp = H.sport, code = syCode(); if (!code) return;
  SY.busy = true; let ch = false;
  const get = async p => { const r = await fetch(FB + code + '/' + p + '.json'); if (!r.ok) throw 0; return r.json(); };
  const put = async (p, m) => { const r = await fetch(FB + code + '/' + p + '.json', {method: 'PUT', body: stamp(m)}); if (!r.ok) throw 0; };
  const same = () => H.view === 'sport' && H.sport === sp && syCode() === code;
  try {
    const v = ((await get('sync_v')) || {}).v || '';
    if (same() && (SY.dirty || !v || v !== syLoad().v)) {
      const d = await get('sync'), far = d && d.sport === sp && d.s ? JSON.parse(d.s) : null;
      if (same()) {
        SY.dirty = false; const M = syLoad(); syTrack(M);
        const R = syMerge(syMine(M), far || {}), body = syStr(R); ch = syApply(R, M); M.v = v; sySave(M);
        if (!far || body !== syStr(far) || !v) { const nv = RID + Date.now(); await put('sync', {t: 'sync', sport: sp, s: body}); await put('sync_v', {t: 'sync', v: nv}); if (same()) { const N = syLoad(); N.v = nv; sySave(N); } }
      }
    }
    SY.st = 'ok';
  } catch (e) { SY.st = 'err'; SY.dirty = true; }
  SY.busy = false;
  if (ch && same()) { if (!OV && !MD) render(); else draw(); }
}
setInterval(() => { if (document.visibilityState === 'visible') syncRun(); }, 20000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncRun(); });
async function linkLaptop() {
  const own = syCode(), code = (prompt('Code vom anderen Laptop eingeben.\nEr steht dort unter der Spielerliste und in den Einstellungen bei „Andere Laptops“.') || '').trim();
  if (!code) return; if (!/^\d{4}$/.test(code)) { alert('Der Code besteht aus 4 Ziffern.'); return; }
  if (code === own) { alert('Das ist der Code von diesem Laptop. Bitte gib den Code vom anderen Laptop ein.'); return; }
  let d = null, b = null;
  try { d = await (await fetch(FB + code + '/sync.json')).json(); if (!d || !d.s) b = await (await fetch(FB + code + '/backup.json')).json(); } catch (e) { alert('Gerade keine Internetverbindung. Bitte später noch einmal versuchen.'); return; }
  const src = d && d.s ? d : b && b.s ? b : null;
  if (!src) { alert('Unter Code ' + code + ' ist nichts gespeichert. Bitte den Code prüfen.'); return; }
  if (src.sport !== H.sport) { alert('Dieser Code gehört zu: ' + (SPORTS[src.sport] ? SPORTS[src.sport].name : src.sport) + '. Bitte dort verbinden.'); return; }
  const M = syLoad(); syTrack(M);
  if (src === b) try { // der andere Laptop hat bisher nur die Cloud-Sicherung
    const o = JSON.parse(b.s), a = b.a ? JSON.parse(b.a) : {}, g = {}; Object.entries(o.sgs || {}).forEach(([k, v]) => { if (v.done && v.ls) g[k] = v; });
    syApply(syMerge(syMine(M), {n: o.demo ? {} : Object.fromEntries((o.players || []).map(p => [p, [b.ts, 1]])), g, a}), M);
  } catch (e) {}
  M.k = code; M.v = ''; sySave(M); SY.dirty = true; while (SY.busy) await new Promise(f => setTimeout(f, 100)); SY.dirty = true; await syncRun(); OV = null; render();
  alert(SY.st === 'ok' ? 'Verbunden. Spielernamen und gespielte Spiele werden ab jetzt automatisch abgeglichen.' : 'Verbunden, aber gerade ohne Internet. Der Abgleich läuft, sobald die Verbindung wieder da ist.');
}
let DOCKC = false; // Seitenleiste eingeklappt?
function drawModal() { // Statusleiste über dem Spielplan; Fenster für Spielauswahl, QR-Code und Einstellungen
  if (BOARD) return;
  const sport = H.view === 'sport', on = sport && TAB() === 'tour' && (S.phase === 'groups' || S.phase === 'ko');
  $('mdl').hidden = true; $('dockt').hidden = true; document.body.classList.remove('dockon');
  document.body.dataset.tab = sport ? TAB() : ''; document.body.classList.toggle('tmode', sport && !(TAB() === 'tour' && S.phase === 'setup')); document.body.classList.toggle('sport', sport); document.body.classList.toggle('dart', sport && SP().counter); $('plab').textContent = SP().counter ? 'Offline-Spieler' : 'Spieler';
  $('tbar').hidden = !on; if (on) $('tbar').innerHTML = tbarHTML();
  const sb = $('setb'); if (sb) { sb.hidden = !sport; const n = Object.values(SES).filter(alive).length; sb.innerHTML = `${ico('set')}<span>Einstellungen</span>${n ? `<span class="pill" title="Verbundene Scheiben">${dot('on')}${n}</span>` : ''}`; }
  const fb = $('fsb'); if (fb) { fb.hidden = !sport; fb.textContent = isFS() ? '⤢' : '⛶'; fb.title = isFS() ? 'Vollbild beenden' : 'Vollbild'; }
  if (!sport) { OV = null; MD = null; }
  const html = OV ? ovHTML() : MD ? (MD.k === 'start' ? startHTML() : pickHTML()) : '';
  const ae = document.activeElement, typing = ae && $('ovlc').contains(ae) && ae.tagName === 'INPUT' && ae.type === 'text';
  $('ovl').hidden = !html; if (!typing) $('ovlc').innerHTML = html || '';
}
function fitView() { // Gruppen / KO-Baum so groß wie möglich, aber ohne Scrollen
  const el = TAB() !== 'tour' ? null : S.phase === 'groups' ? $('gwrap') : S.phase === 'ko' ? $('bracket') : null;
  document.documentElement.style.removeProperty('--gf'); if (!BOARD) fitTitle();
  if (H.view !== 'sport' || !el || BOARD) return;
  const de = document.documentElement, fits = () => de.scrollHeight <= innerHeight + 1 && (S.phase !== 'ko' || el.scrollWidth <= el.parentElement.clientWidth + 1);
  let lo = 11, hi = 34;
  while (hi - lo > 0.5) { const m = (lo + hi) / 2; de.style.setProperty('--gf', m + 'px'); if (fits()) lo = m; else hi = m; }
  de.style.setProperty('--gf', lo + 'px');
}
document.fonts.ready.then(() => { try { fitView(); } catch (e) {} });
let FITT = null; addEventListener('resize', () => { clearTimeout(FITT); FITT = setTimeout(fitView, 120); });
function tbarHTML() { // kompakte Leiste: Scheiben mit Status, Fortschritt, KO-Start, nächstes Spiel
  let chips = '';
  if (SP().counter) {
    chips = Object.entries(SES).map(([c, x]) => { const s = bstate(x);
      return `<button class="chip ${s.c}" data-d="${alive(x) && x.st !== 'run' ? 'pickses' : alive(x) && x.v ? 'rc' : 'set'}" data-c="${c}" title="Code ${c}">${dot(s.c)}<b>${esc(x.name)}</b> <span>${esc(s.t)}</span></button>`; }).join('')
      + DCW.filter(w => w.win && !w.win.closed && !w.done).map(w => `<span class="chip on"><b>Fenster</b> <span>${esc(w.p.join(' : '))}</span></span>`).join('');
  }
  let prog = '';
  if (S.phase === 'groups') {
    let tot = 0, dn = 0; S.groups.forEach((pl, gi) => fixes(gi).forEach(([i, j]) => { tot++; if (okG(S.gres[gi + ':' + i + ':' + j]) || gone(pl[i]) || gone(pl[j])) dn++; }));
    prog = dn < tot ? `<span class="prog"><b>${dn}/${tot}</b> Spiele fertig</span>` : '<button class="tnext go" data-d="proxy" data-t="kostart">KO-Phase starten ▸</button>';
  } else if (S.phase === 'ko') {
    const R = compute(), all = R.flat().filter(m => m.a && m.b && !m.bye), dn = all.filter(m => m.w).length;
    prog = `<span class="prog"><b>${dn}/${R.flat().filter(m => !m.bye).length}</b> KO-Spiele</span>`;
  }
  const next = SP().counter && pending().length ? '<button class="tnext" data-d="pick">Nächstes Spiel ▸</button>' : '';
  return chips + '<span class="tsp"></span>' + prog + next;
}
document.addEventListener('click', e => {
  if (e.target.id === 'ovl' && !BOARD) { if (OV) OV = null; else MD = null; drawModal(); return; }
  const b = e.target.closest('[data-m],[data-d]'); if (!b || BOARD) return;
  const a = b.dataset.m || b.dataset.d;
  if (a === 'pick') openPick(null);
  else if (a === 'pickses') { OV = null; openPick({code: b.dataset.c}); }
  else if (a === 'qr') { if (MD && MD.k === 'start') MD = null; openQR(b.dataset.c); }
  else if (a === 'qrnew') openQR();
  else if (appClick(a, b)) return;
  else if (a === 'set') openSet();
  else if (a === 'design') openDesign();
  else if (a === 'ovclose') { OV = null; drawModal(); }
  else if (a === 'rm') { const x = SES[b.dataset.c]; if (x && x.st === 'run' && !confirm(x.name + ' spielt gerade. Trotzdem trennen?')) return; removeBoard(b.dataset.c); if (OV && OV.k === 'qr') OV = null; render(); }
  else if (a === 'fs') toggleFS();
  else if (a === 'proxy') { const t = b.dataset.t; if (t === 'home' || t === 'gback' || t === 'kback') OV = null; drawModal(); $(t).click(); drawModal(); }
  else if (a === 'tog') { OV[b.dataset.k] = !OV[b.dataset.k]; drawModal(); }
  else if (a === 'cbload') cloudLoad();
  else if (a === 'link') linkLaptop();
  else if (a === 'ren') { const r = renamePlayer($('rnsel').value, $('rnnew').value); if (r) alert(r); else drawModal(); }
  else if (a === 'cer') showCer();
  else if (a === 'eval') showEval();
  else if (a === 'stats') showStats();
  else if (a === 'endt') endTournament();
  else if (a === 'simgo') {
    if (!confirm(SIM.src === 'new' ? 'Neues Testturnier starten? Das aktuelle Turnier wird dabei zurückgesetzt' + (SIM.np ? ' und die Spielerliste durch Demo-Spieler ersetzt' : '') + '. Tipp: vorher „Speichern“ antippen.' : 'Aktuelles Turnier weiterspielen? Offene Spiele werden mit Zufallsergebnissen gefüllt.')) return;
    SIM.run = true; SIM.n = 0; SIM.fails = 0; SIM.pause = false; SIM.err = '';
    if (SIM.src === 'new') simNew();
    if (SIM.sp !== 'now') { OV = null; drawModal(); } simBadge(); if (SIM.sp !== 'step') simTick();
  }
  else if (a === 'simone') { if (!SIM.run) { SIM.run = true; SIM.n = 0; SIM.pause = true; SIM.src = 'cont'; } simTick(true); }
  else if (a === 'simstop') { SIM.run = false; simBadge(); drawModal(); }
  else if (a === 'urk') dlUrk();
  else if (a === 'urk1') dlUrk([b.dataset.n]);
  else if (a === 'urkp') printUrk();
  else if (a === 'print') { OV = null; drawModal(); setTimeout(() => window.print(), 50); }
  else if (a === 'close') { MD = null; drawModal(); render(); }
  else if (a === 'grp') { MD.g = +b.dataset.g; drawModal(); }
  else if (a === 'local') { const mi = MD.mi; MD = null; drawModal(); openDC(mi.isG, mi.key); }
  else if (a === 'ses') { const mi = MD.mi; MD = null; drawModal(); sendStart(b.dataset.c, mi); }
  else if (a === 'go') {
    const m = pending().find(x => x.id === b.dataset.id), t = MD.target; if (!m) return;
    const sk = m.p.find(n => streakBlocked(n, S.seq));
    if (sk && !confirm(sk + ' hätte damit drei Spiele hintereinander. Trotzdem starten?')) return;
    if (t && t.win) { MD = null; drawModal(); openDC(m.isG, m.key, t.win); }
    else if (t && t.code) { const mi = matchInfo(m.isG, m.key); MD = null; drawModal(); if (mi && SES[t.code]) sendStart(t.code, mi); }
    else askStart(m.isG, m.key);
  }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset && t.dataset.d === 'man' && !BOARD) { S.manual = t.checked; save(); render(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (OV || MD) && !BOARD) { if (OV) OV = null; else MD = null; drawModal(); } });

// ---------- Scheiben-Modus (iPad): Seite mit #board öffnen (QR-Code), Spiele selbst auswählen ----------
let BFIT = false, BFITS = null; try { BFIT = localStorage.getItem('cvjm-board-fit') === '1'; } catch (e) {}
const IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const KIOSK = /&kiosk/.test(location.hash); // Anzeige am Raspberry Pi
let APP = KIOSK; try { APP = APP || !!navigator.standalone || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches; } catch (e) {}
if (APP) BFIT = true; // als App vom Home-Bildschirm: immer festes Vollbild
let BL = null, BMSG = '', BLAST = '', BHOST = 0, BVIEW = 'list', BTIMER = null;
let DEV = ''; try { DEV = localStorage.getItem('cvjm-board-dev') || ''; if (!DEV) { DEV = Math.random().toString(36).slice(2, 10); localStorage.setItem('cvjm-board-dev', DEV); } } catch (e) { DEV = Math.random().toString(36).slice(2, 10); }
const BKEY = 'cvjm-board-code';
function initBoard() {
  document.body.classList.add('boardmode'); $('boardui').hidden = false;
  const m = location.hash.match(/board=?(\d{4}(?:\d{2})?)/i);
  let saved = ''; try { saved = localStorage.getItem(BKEY) || ''; } catch (e) {}
  $('brc').value = m ? m[1] : saved;
  $('bgo').onclick = () => { if (BFIT) toggleFS(true); wakeLock(); connectBoard(); };
  $('brc').onkeydown = e => { if (e.key === 'Enter') { if (BFIT) toggleFS(true); wakeLock(); connectBoard(); } };
  $('bfs').onclick = () => { // Schalter: bleibt an, bis er wieder gedrückt wird
    if (APP) { BFIT = true; bdraw(); return; }
    BFIT = !BFIT; try { localStorage.setItem('cvjm-board-fit', BFIT ? '1' : '0'); } catch (e) {}
    toggleFS(BFIT); wakeLock(); bdraw();
    if (BFIT && IOS) { if (!FSAPI) $('bguide').hidden = false; else setTimeout(() => { if (BFIT && !isFS()) $('bguide').hidden = false; }, 900); } // iPhone: festes Vollbild nur als App vom Home-Bildschirm
  };
  $('bguide').onclick = e => { if (e.target.closest('[data-gx]') || e.target === $('bguide')) $('bguide').hidden = true; };
  document.addEventListener('touchmove', e => { if (BFIT && !e.target.closest('#blist,#bguide')) e.preventDefault(); }, {passive: false});
  document.addEventListener('gesturestart', e => { if (BFIT) e.preventDefault(); }, {passive: false});
  document.addEventListener('pointerup', e => { if (BFIT && !APP && !isFS() && !e.target.closest('#bfs,#bguide')) { toggleFS(true); wakeLock(); } }, true); // Vollbild verloren (Wischen, Tastatur): beim nächsten Tippen zurück
  window.addEventListener('orientationchange', () => setTimeout(() => { scrollTo(0, 0); bdraw(); }, 300));
  $('bfr').addEventListener('load', () => { BFITS = null; bdraw(); adSend(); });
  $('blist').onclick = e => {
    if (BR && e.target.closest('[data-adf]')) { rput(BR.code, 'adr', {t: 'adr'}); return; }
    const b = e.target.closest('[data-bp]'); if (!b || b.disabled || !BR) return;
    if (BFIT) toggleFS(true); wakeLock();
    BMSG = 'Spiel wird gestartet …'; BR.drop = null; rpost(BR.code, {t: 'pick', id: b.dataset.bp, dev: DEV, h: BL ? BL.from : ''}); bdraw();
  };
  $('bdis').onclick = () => { if (!confirm('Verbindung zum Turnier-Rechner trennen?')) return; bend('Getrennt. Code eingeben oder QR-Code neu scannen.'); };
  if (m || (saved && fixB(saved))) connectBoard(); else bdraw();
  setInterval(() => { if (BR) bbeat(); bdraw(); }, 25000);
  if (KIOSK) { let ct; document.body.classList.add('kiosk'); addEventListener('mousemove', () => { document.body.classList.remove('kiosk'); clearTimeout(ct); ct = setTimeout(() => document.body.classList.add('kiosk'), 4000); }); }
}
const bbeat = () => { const g = BR.cur && !BR.cur.doneSent ? BR.cur : null; rput(BR.code, 'hb_b', {t: 'hb', dev: DEV, run: g ? g.id : '', p: g ? g.p : []}); }; // Lebenszeichen, dazu: welches Spiel läuft hier
function bleave(text) { // Spiel auf dieser Scheibe abbrechen
  const m = {t: 'drop', id: BR.cur.id}; if (fixB(BR.code)) { rput(BR.code, 'drop', m); rput(BR.code, 'start', null); rput(BR.code, 'view', null); } else rpost(BR.code, m);
  BR.drop = BR.cur.id; BR.cur = null; BVIEW = 'list'; BMSG = text; netClose(true); $('bfr').removeAttribute('srcdoc'); bbeat(); bdraw();
}
function bend(msg) {
  if (BR && BR.es) BR.es.close();
  netClose(); BR = null; BL = null; BMSG = msg || ''; try { localStorage.removeItem(BKEY); } catch (e) {}
  $('bfr').removeAttribute('srcdoc'); $('bfr').hidden = true; bdraw();
}
function connectBoard() {
  const code = $('brc').value.trim(); if (!/^\d{4}(\d{2})?$/.test(code)) { BMSG = 'Bitte den ' + CODELEN + '-stelligen Code eingeben.'; bdraw(); return; }
  if (BR && BR.es) BR.es.close();
  try { localStorage.setItem(BKEY, code); } catch (e) {}
  const hs = '#board=' + code + (KIOSK ? '&kiosk' : ''), fx = fixB(code); if (location.hash !== hs) history.replaceState(null, '', hs);
  BR = {code, cur: null, es: null, h: {}}; BL = null; BMSG = ''; BHOST = 0; BVIEW = 'list';
  BR.es = rlisten(code, m => {
    if (m._age < ALIVE && (m.t === 'hb' || m.t === 'list')) BHOST = Math.max(BHOST, Date.now() - Math.max(0, m._age));
    if (m.t === 'hb' && m._k === 'hb_h') BR.h[m.from] = Date.now() - Math.max(0, m._age);
    if (m._k === 'hb_b') return;
    if (m.t === 'done') { if (m._age > 7 * 864e5) rput(code, m._k, null); return; } // nie abgeholte Ergebnisse nach einer Woche aufräumen
    if (m.t === 'cmd') { rput(code, m._k, null); if (!m._old && BR.cur && m.id === BR.cur.id) { if (m.a === 'quit') bleave(fx ? '' : 'Das Spiel wurde am Handy beendet.'); else if (m.a === 'end') { clearTimeout(BTIMER); BVIEW = 'list'; bdraw(); } else bpost({dc: 'cmd', a: m.a, v: m.v}); } return; } // Fernbedienung vom Handy
    if (m.t === 'adr') return; // „Scheibe ist leer“: holt sich die Scheibenbox ab
    if (m.t === 'ad') { BR.ad = m; BR.adt = Date.now() - Math.max(0, m._age); adSend(); clearTimeout(BR.awt); if (m.w) BR.awt = setTimeout(bdraw, 16000); } // erkannte Darts von der Scheibenbox
    if (m.t === 'list') { BL = m; m.items = m.items || []; /* Firebase speichert leere Listen nicht */ if (BMSG === 'Spiel wird gestartet …' && !(BR.cur)) {} }
    else if (m.t === 'start' && fx && m._age > 6 * 3600e3) rput(code, 'start', null); // altes Spiel von gestern nicht wieder öffnen
    else if (m.t === 'start' && m.id !== BR.drop && (!BR.cur || BR.cur.id !== m.id)) { // neues Spiel vom Turnier-Rechner
      BR.cur = m; BMSG = ''; BVIEW = 'game'; clearTimeout(BTIMER); bbeat(); netOpen(m.cfg.net, bpost);
      $('bfr').srcdoc = dcDoc(KIOSK ? {...m.cfg, kio: 1} : m.cfg, m.p.join(' gegen '));
    } else if (m.t === 'msg' && !m._old && m.kick === DEV) { bend('Dieser QR-Code gehört schon zu einer anderen Scheibe. Bitte am Turnier-Rechner „Weitere Scheibe verbinden“ wählen und den neuen QR-Code scannen.'); return; }
    else if (m.t === 'msg' && !m._old && !m.kick) { BMSG = m.text; if (m.stop) { BR.cur = null; BVIEW = 'list'; $('bfr').removeAttribute('srcdoc'); } }
    else if (m.t === 'end' && !m._old) { bend('Der Turnier-Rechner hat die Verbindung getrennt.'); return; }
    bdraw();
  }, bdraw);
  if (!fx) rpost(code, {t: 'join', dev: DEV}); bbeat();
  if (!fx) [3000, 9000].forEach(ms => setTimeout(() => { if (BR && BR.code === code && !BL) { rpost(code, {t: 'join', dev: DEV}); rput(code, 'hb_b', {t: 'hb', dev: DEV}); } }, ms)); // falls die Anmeldung zu früh kam
  bdraw();
}
const bpost = m => { try { $('bfr').contentWindow.postMessage(m, '*'); } catch (e) {} };
function adSend() { if (BR && BR.ad) try { $('bfr').contentWindow.postMessage({dc: 'ad', m: BR.ad, age: Date.now() - BR.adt}, '*'); } catch (e) {} }
function bdraw() {
  if (!BOARD) return;
  const con = !!BR, fx = con && fixB(BR.code), hostOk = fx || (BHOST && Date.now() - BHOST < ALIVE), ok = con && RST === 'verbunden' && hostOk;
  $('bcon').hidden = con; $('bdis').hidden = !con;
  $('bdot').className = 'dot ' + (ok ? 'on' : con ? (RST === 'verbunden' ? 'wait' : 'off') : 'wait');
  $('bst').textContent = !con ? 'Scheibe verbinden' : 'Scheibe ' + BR.code + ' · ' + (ok ? fx ? 'bereit' : 'verbunden' : RST !== 'verbunden' ? (RST || 'verbinde …') : 'warte auf den Turnier-Rechner …');
  const fit = BFIT; $('bfs').textContent = APP ? 'App' : fit ? 'Vollbild aus' : 'Vollbild'; $('bfs').hidden = APP; document.body.classList.toggle('bfit', fit);
  const fsk = fit + '|' + isFS(); if (BFITS !== fsk) { BFITS = fsk; try { $('bfr').contentWindow.postMessage({dc: 'fit', on: fit, fs: isFS() || !FSAPI}, '*'); } catch (e) {} }
  const bm = OBX.length ? 'Kein WLAN: ' + OBX.length + (OBX.length === 1 ? ' Ergebnis wird' : ' Ergebnisse werden') + ' gespeichert und automatisch gesendet, sobald die Verbindung wieder da ist.' : BMSG;
  $('bmsg').hidden = !bm; $('bmsg').textContent = bm;
  const game = con && BVIEW === 'game' && BR.cur;
  $('bfr').hidden = !game; $('blist').hidden = !con || game;
  if (!con || game) return;
  if (fx && !(BL && ['groups', 'ko'].includes(BL.phase) && BL.items.length && Date.now() - (BR.h[BL.from] || 0) < ALIVE)) { $('blist').innerHTML = idleHTML(); return; }
  let h = BLAST ? `<div class="blast">Letztes Spiel: ${BLAST}</div>` : '';
  if (!BL) h += '<p class="bwait">Warte auf die Spielliste vom Turnier-Rechner …</p>';
  else {
    h += `<h2>${esc(BL.title || 'Turnier')} · nächstes Spiel wählen</h2>`;
    if (!BL.items.length) h += `<p class="bwait">${BL.phase === 'single' || BL.phase === 'setup' ? 'Das Spiel wird am Turnier-Rechner oder Handy gestartet.' : 'Gerade ist kein Spiel offen.'}<br><small>Neue Spiele erscheinen hier automatisch.</small></p>`;
    const gs = []; BL.items.forEach(i => { if (!gs.includes(i.gt)) gs.push(i.gt); });
    gs.forEach(g => {
      h += `<div class="bgrp"><h3>${esc(g)}</h3>` + BL.items.filter(i => i.gt === g).map(i =>
        `<button class="bgame" data-bp="${esc(i.id)}"${i.busy ? ' disabled' : ''}><span>${esc(i.p[0])} <i>gegen</i> ${esc(i.p[1])}</span><small>${i.busy ? 'läuft gerade auf einer anderen Scheibe' : i.sk ? esc(i.sk) + ': 3. Spiel in Folge' : ''}</small></button>`).join('') + '</div>';
    });
  }
  const bh = boardHist(); if (bh.length) h += '<div class="bgrp bhist"><h3>Letzte Spiele auf dieser Scheibe</h3>' + bh.map((g, i) => msRow('b:' + i, g)).join('') + '</div>';
  $('blist').innerHTML = h;
}
window.addEventListener('message', e => { // Dartcounter-Meldungen an den Turnier-Rechner weitergeben
  if (!BOARD || !BR || e.source !== $('bfr').contentWindow) return;
  const d = e.data;
  if (d && d.dc === 'net') { netMsg(d); return; }
  if (d && d.dc === 'adr') { rput(BR.code, 'adr', {t: 'adr'}); return; }
  if (d && d.dc === 'view' && BR.cur) { BR.vv = d.v; if (!BR.vt) BR.vt = setTimeout(() => { if (!BR) return; BR.vt = 0; if (BR.cur) rput(BR.code, 'view', {t: 'view', id: BR.cur.id, p: BR.cur.p, v: BR.vv}); }, 350); return; }
  if (d && d.dc === 'live' && BR && BR.cur) { const n = Date.now(); if (n - (BR.lt || 0) > 1500) { BR.lt = n; rput(BR.code, 'live', {t: 'live', id: BR.cur.id, tid: BR.cur.tid, st: d.st}); } else { clearTimeout(BR.ltt); BR.ltt = setTimeout(() => { BR.lt = Date.now(); if (BR && BR.cur) rput(BR.code, 'live', {t: 'live', id: BR.cur.id, tid: BR.cur.tid, st: d.st}); }, 1500); } return; }
  if (d && d.dc === 'done' && BR.cur) {
    if (BR.cur.doneSent) return; BR.cur.doneSent = true;
    const fx = fixB(BR.code); rsafe(BR.code, {t: 'done', id: BR.cur.id, tid: BR.cur.tid, a: d.a, b: d.b, ls: d.ls, st: d.st, fs: d.fs, gm: d.gm || '', hb: d.hb}, fx ? 'done-' + BR.cur.id.replace(/\W/g, '_') : ''); if (fx) { rput(BR.code, 'start', null); bbeat(); }
    boardKeep({p: BR.cur.p, ls: d.ls || [d.a, d.b], st: d.st, fs: d.fs, t: GMN[d.gm] || '', ts: Date.now(), hb: d.hb});
    BLAST = BR.cur.p.map((n, i) => nam(n) + ' ' + (d.ls ? d.ls[i] : [d.a, d.b][i])).join(' : ');
    clearTimeout(BTIMER); BTIMER = setTimeout(() => { BVIEW = 'list'; bdraw(); }, KIOSK && hbGood(d.hb, BR.cur.p) ? 45000 : 15000); // nach dem Siegerbildschirm zur Spielliste; auf der großen Anzeige länger, damit man die Trefferbilder ansehen kann
  } else if (d && d.dc === 'stats') clearTimeout(BTIMER); // Statistik offen: nicht wegschalten
  else if (d && d.dc === 'tap') { if (BFIT && !isFS()) { toggleFS(true); wakeLock(); } } // Vollbild wurde vom System beendet: beim nächsten Tippen wieder rein
  else if (d && d.dc === 'next') { clearTimeout(BTIMER); BVIEW = 'list'; bdraw(); }
  else if (d && d.dc === 'back' && BR.cur) {
    bleave(fixB(BR.code) ? '' : 'Spiel abgebrochen. Wähle jetzt das richtige Spiel.');
  }
});

// ---------- Eins gegen Eins / Trainingsmodus ----------
let LS = null, LD = null; // Legs aller Spieler und ganze Meldung aus dem Dartcounter
const BOTAVG = [0, 27, 35, 41, 48, 55, 62, 68, 75, 80, 87], ISBOT = n => !!fgLv(n);
const GMN = {atc: 'Around the Clock', cricket: 'Cricket', shanghai: 'Shanghai', dbl: 'Doppel-Training', chk: 'Checkout-Training', sco: 'Punkte-Training', cam: 'Kamera-Test'};
const TRN = ['dbl', 'chk', 'sco'], TRT = TRN.map(k => GMN[k]), trF = {dbl: v => v + ' Punkte', chk: v => v + ' von 10', sco: v => v + ' Punkte'}; // Trainingsprogramme: gehen allein, zählen nicht als Spiel oder Sieg
const trData = a => { const P = {}; Object.values(a.g).filter(g => g.fs && TRT.includes(g.t)).sort((x, y) => x.ts - y.ts).forEach(g => g.p.forEach((n, i) => { if (ISBOT(n)) return; const x = P[nkey(n)] = P[nkey(n)] || {n}, k = TRN[TRT.indexOf(g.t)]; x.n = n; (x[k] = x[k] || []).push({ts: g.ts, v: (g.fs[i] || {}).s || 0}); })); return P; };
const sfmt = g => GMN[g.gm] || `${g.start} · ${g.dout ? 'Double-Out' : 'Single-Out'} · ${g.sets > 1 ? `Best of ${2 * g.sets - 1} Sets · je ` : ''}Best of ${2 * g.legs - 1} ${g.legs === 1 ? 'Leg' : 'Legs'}`;
function toSingle() { S.sel = []; save(); toTab('play'); }
function finishSingle(key, a, b) {
  const g = S.sgs[key]; if (!g) return;
  g.done = true; g.ls = LS && LS.length === g.names.length ? LS : [a, b].slice(0, g.names.length); if (LD) { if (Array.isArray(LD.st)) g.st = LD.st; if (Array.isArray(LD.fs)) g.fs = LD.fs; } LS = LD = null; save(); render();
}
// ---------- Siegerehrung, Highlights, Urkunden ----------
function pstats() {
  const P = {};
  S.players.forEach(n => P[n] = {n, sp: 0, t: 0, z: 0, m: 0, h: 0, l: 0});
  Object.values(mstAll()).forEach(m => m.p.forEach((n, i) => {
    const x = P[n] = P[n] || {n, sp: 0, t: 0, z: 0, m: 0, h: 0, l: 0}, q = m.st[i] || {};
    x.sp++; x.t += q.t || 0; x.z += q.n || 0; x.m += q.m || 0; x.h = Math.max(x.h, q.h || 0);
    if (q.l && (!x.l || q.l < x.l)) x.l = q.l;
  }));
  Object.values(P).forEach(x => x.avg = x.z ? x.t / x.z : 0);
  return P;
}
function ptotals() { // Bilanz über das ganze Turnier: Siege, Legs, Schnitt, Gruppenplatz
  const T = {}, P = pstats(), g = n => T[n] = T[n] || {n, s: 0, lf: 0, la: 0, pts: 0, gp: 0};
  S.players.forEach(g);
  (S.groups || []).forEach((_, gi) => table(gi).forEach((x, i) => { const t = g(x.n); t.s += x.s; t.lf += x.lf; t.la += x.la; t.pts += x.pts; t.gp = x.pl || i + 1; t.gavg = x.avg; }));
  if (S.phase === 'ko' && S.order && S.order.length) compute().forEach((ms, r) => ms.forEach((m, i) => {
    const res = S.kres[r + '-' + i]; if (m.bye || !m.a || !m.b || !m.w) return;
    const A = g(m.a), B = g(m.b); (m.w === 'a' ? A : B).s++;
    if (res && Number.isInteger(res.a) && Number.isInteger(res.b)) { A.lf += res.a; A.la += res.b; B.lf += res.b; B.la += res.a; }
  }));
  Object.values(T).forEach(t => { t.d = t.lf - t.la; t.avg = S.mavg[t.n] > 0 ? S.mavg[t.n] : P[t.n] && P[t.n].avg ? P[t.n].avg : t.gavg || 0; });
  return T;
}
function ranking() { // {done, list:[{n, pl}]}; gleiche Bilanz = gleicher Platz
  const T = ptotals(), out = [], seen = new Set();
  const block = (names, base, same, L) => { // Spieler, die in derselben Runde ausgeschieden sind
    const X = names.filter(n => n && !seen.has(n)).map(n => T[n] || {n, s: 0, d: 0, avg: 0, lf: 0});
    X.sort((a, b) => rkCmp(a, b, false, L) || a.n.localeCompare(b.n));
    X.forEach((x, i) => { seen.add(x.n); out.push({n: x.n, pl: same ? base : i && !rkCmp(x, X[i - 1], false, L) ? out[out.length - 1].pl : base + i}); });
  };
  let done = false;
  if (S.phase === 'ko' && S.order && S.order.length) {
    const rd = compute(), R = rd.length, fin = rd[R - 1][0], ch = wn(fin);
    done = !!ch;
    if (ch) { block([ch], 1); block([fin.w === 'a' ? fin.b : fin.a], 2); }
    for (let r = R - 2; r >= 0; r--) block(rd[r].filter(m => m.w && !m.bye).map(m => m.w === 'a' ? m.b : m.a), Math.pow(2, R - 1 - r) + 1, S.semi3 && r === R - 2, rkKO());
  } else if (S.phase === 'groups' && lg() && S.groups && S.groups[0]) {
    let tot = 0, dn = 0; fixes(0).forEach(([i, j]) => { tot++; if (okG(S.gres['0:' + i + ':' + j])) dn++; });
    done = tot > 0 && dn === tot; table(0).forEach(x => { seen.add(x.n); out.push({n: x.n, pl: x.pl}); });
  }
  block(S.players.filter(n => !seen.has(n)), out.length + 1);
  return {done, list: out};
}
function hlights(P) {
  const L = Object.values(P).filter(x => x.sp), best = (f, fmt, low) => {
    const v = L.map(f).filter(v => v > 0); if (!v.length) return null;
    const m = low ? Math.min(...v) : Math.max(...v); return {v: fmt(m), n: L.filter(x => f(x) === m).map(x => x.n).join(', ')};
  };
  return [['Bester Schnitt', best(x => x.avg, v => v.toFixed(1))], ['Meiste 180er', best(x => x.m, v => v)], ['Höchstes Finish', best(x => x.h, v => v)], ['Bestes Leg', best(x => x.l, v => v + ' Darts', true)]].filter(x => x[1]);
}
function finale(champ) { // Turnierende: Sieger groß, dann Siegerehrung, dann Urkunden
  OV = null; MD = null; drawModal();
  let conf = ''; const C = ['#ffd23f', '#d3202a', '#fff', '#1f8a4c', '#3b82f6']; for (let k = 0; k < 140; k++) conf += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${C[k % 5]};animation-delay:${(Math.random() * 6).toFixed(2)}s;animation-duration:${(3 + Math.random() * 3).toFixed(1)}s"></i>`;
  const d = document.createElement('div'); d.id = 'winov';
  d.innerHTML = `<div class="cconf">${conf}</div><div class="wbeam w1"></div><div class="wbeam w2"></div>${SP().counter ? fig(champ) : ''}<div class="wlab">Turniersieger</div><div class="wname"></div><div class="wsub">${esc(S.name.trim() || SP().name)} · CVJM Dettingen</div><button class="wnext">Weiter zur Siegerehrung ▸</button>`;
  d.querySelector('.wname').textContent = champ; document.body.appendChild(d);
  let t; const next = () => { clearTimeout(t); if (!d.isConnected) return; d.classList.add('out'); setTimeout(() => { d.remove(); showCer(true); }, 500); };
  d.querySelector('.wnext').onclick = next; t = setTimeout(next, 12000);
}
function showCer(auto) {
  OV = null; drawModal();
  const {list} = ranking(), P = pstats(), at = p => list.filter(x => x.pl === p).map((x, i) => (i || !SP().counter ? '' : fig(x.n)) + esc(x.n)).join('<br>') || '–';
  const st = (p, cls, h) => `<div class="cerst ${cls}"><div class="cnm">${at(p)}</div><div class="cbl" style="--h:${h}"><b>${p}</b></div></div>`;
  let conf = ''; const C = ['#ffd23f', '#d3202a', '#fff', '#1f8a4c', '#3b82f6']; for (let k = 0; k < 80; k++) conf += `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${C[k % 5]};animation-delay:${(1.6 + Math.random() * 3).toFixed(2)}s;animation-duration:${(3 + Math.random() * 3).toFixed(1)}s"></i>`;
  const d = document.createElement('div'); d.id = 'cer';
  d.innerHTML = `<div class="cconf">${conf}</div><button class="cx" aria-label="Schließen">×</button><h2>${esc(S.name.trim() || SP().name)}</h2><p class="csub">Siegerehrung</p>
    <div class="cpod">${SP().counter ? st(2, 's2', '46%') + st(1, 's1', '62%') + st(3, 's3', '32%') : st(2, 's2', '55%') + st(1, 's1', '80%') + st(3, 's3', '38%')}</div>
    <div class="chl">${hlights(P).map(([t, x]) => `<div><small>${t}</small><b>${esc(x.v)}</b><span>${esc(x.n)}</span></div>`).join('')}</div><button class="cnext">Weiter zu den Urkunden ▸</button>`;
  let at0; const toEval = () => { clearTimeout(at0); if (d.isConnected) { d.remove(); showEval(); } };
  d.onclick = e => { if (e.target.closest('.cx')) { clearTimeout(at0); d.remove(); } else if (e.target.closest('.cnext')) toEval(); };
  if (auto) at0 = setTimeout(toEval, 20000);
  document.body.appendChild(d);
}
function urkData(x, P) {
  const p = P[x.n] || {};
  return {t: S.name.trim() || SP().name, n: x.n, pl: x.pl, a: p.sp ? +p.avg.toFixed(1) : 0, m: p.m || 0, h: p.h || 0, l: p.l || 0, d: new Date().toLocaleDateString('de-DE'), x: SP().counter ? 1 : 0};
}
const urkURL = u => new URL('urkunde.html', location.href).href.split('#')[0] + '#urk=' + b64u(u); // eigene Seite, die ohne Passwort offen bleibt
async function dlUrk(names) {
  const {list} = ranking(), P = pstats(), L = names ? list.filter(x => names.includes(x.n)) : list;
  for (const x of L) {
    const c = await urkunde(urkData(x, P)), a = document.createElement('a');
    a.href = c.toDataURL('image/png'); a.download = `Urkunde-${String(x.pl).padStart(2, '0')}-${fname(x.n)}.png`;
    document.body.appendChild(a); a.click(); a.remove(); await new Promise(r => setTimeout(r, 450));
  }
}
async function printUrk() {
  const w = window.open('', '_blank'); if (!w) { alert('Bitte Pop-ups erlauben, um die Urkunden zu drucken.'); return; }
  w.document.write('<title>Urkunden</title><p style="font-family:sans-serif">Urkunden werden erstellt …</p>');
  const {list} = ranking(), P = pstats(); let h = '<style>@page{size:A4 landscape;margin:0}body{margin:0}img{width:100vw;height:100vh;object-fit:contain;page-break-after:always;display:block}</style>';
  for (const x of list) h += `<img src="${(await urkunde(urkData(x, P))).toDataURL('image/png')}">`;
  w.document.body.innerHTML = h; w.document.head.innerHTML = h.slice(0, h.indexOf('</style>') + 8); setTimeout(() => w.print(), 600);
}
function rkHTML() {
  const R = rkList(), opt = (cur, i) => `<select data-rkc="${i}"><option value="">– keins –</option>${Object.keys(RKC).filter(k => SP().counter || k !== 'avg').map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${RKC[k][0]}</option>`).join('')}</select>`;
  return `<div class="gcard pmin rkset"><p class="osmall">Reihenfolge, nach der Spieler verglichen werden: in der Gruppentabelle nach den Punkten, bei der Endplatzierung für alle, die in der Gruppenphase ausgeschieden sind.</p>`
    + [0, 1, 2, 3].map(i => `<label>${i + 1}. Kriterium ${opt(R[i] || '', i)}</label>`).join('')
    + `<p class="osmall"><b>KO-Phase:</b> Wer in derselben KO-Runde ausscheidet (z.&nbsp;B. Viertelfinale), wird so platziert:</p>`
    + [0, 1, 2].map(i => `<label>${i + 1}. Kriterium ${opt(rkKO()[i] || '', i).replace('data-rkc=', 'data-rkk=')}</label>`).join('')
    + `<p class="osmall">Ist alles gleich, bekommen die Spieler denselben Platz (z.&nbsp;B. beide Platz 1).</p>`
    + `<label>Gleichstand an der Weiterkommen-Grenze <select data-d="tie"><option value="stechen"${S.tie !== 'los' ? ' selected' : ''}>Stechen (KO-Start wartet)</option><option value="los"${S.tie === 'los' ? ' selected' : ''}>Los entscheidet automatisch</option></select></label>`
    + `<label class="ochk"><input type="checkbox" data-d="semi3"${S.semi3 ? ' checked' : ''}> Beide Halbfinal-Verlierer auf Platz 3</label></div>`;
}
document.addEventListener('change', e => {
  const t = e.target; if (BOARD || !t.dataset) return;
  if (t.dataset.rkk != null) { const R = rkKO().slice(); R[+t.dataset.rkk] = t.value; S.rkko = R.filter((k, i) => k && R.indexOf(k) === i); save(); render(); drawModal(); }
  else if (t.dataset.rkc != null) { const R = rkList().slice(); R[+t.dataset.rkc] = t.value; S.rk = R.filter((k, i) => k && R.indexOf(k) === i); save(); render(); drawModal(); }
  else if (t.dataset.d === 'tie') { S.tie = t.value; save(); render(); }
  else if (t.dataset.d === 'semi3') { S.semi3 = t.checked; save(); render(); }
});
function showEval() { // Auswertung: alle Spieler mit QR-Code zur eigenen Urkunde
  OV = null; drawModal();
  const {list, done} = ranking(), P = pstats();
  const d = document.createElement('div'); d.id = 'evalp';
  d.innerHTML = `<div class="evh"><div><h2>Auswertung · ${esc(S.name.trim() || SP().name)}</h2><p>${done ? 'Endstand' : 'Vorläufiger Stand'} · QR-Code scannen, um die eigene Urkunde aufs Handy zu laden</p></div><div class="evb"><button data-e="cer">Siegerehrung</button><button data-e="print">Drucken</button><button data-e="x">Schließen</button><button data-e="end" class="red">Turnier beenden</button></div></div>`
    + `<div class="evg">${list.map(x => { const u = urkData(x, P); return `<div class="evc${x.pl <= 3 ? ' m' + x.pl : ''}"><div class="evpl">${x.pl}.</div><div class="evn">${esc(x.n)}</div>${u.x && u.a ? `<div class="evs">Ø ${u.a.toFixed(1)} · ${u.m}× 180 · HF ${u.h || '–'}</div>` : ''}<a href="${esc(urkURL(u))}" target="_blank" rel="noopener" title="Urkunde öffnen">${qrSVG(urkURL(u))}</a><button data-e="dl" data-n="${esc(x.n)}">Urkunde</button></div>`; }).join('')}</div>`;
  d.onclick = e => { const b = e.target.closest('[data-e]'); if (!b) return; const a = b.dataset.e;
    if (a === 'x') d.remove(); else if (a === 'print') window.print(); else if (a === 'cer') { d.remove(); showCer(); } else if (a === 'dl') dlUrk([b.dataset.n]); else if (a === 'end') endTournament(); };
  document.body.appendChild(d);
}
// ---------- Testlauf: Ergebnisse und Statistiken zufällig erzeugen ----------
const SIM = {to: 'all', max: 0, sp: 'slow', np: null, run: false, n: 0, src: 'new', err: ''};
const DEMO = ['Anna', 'Ben', 'Carla', 'David', 'Emil', 'Frieda', 'Gustav', 'Hanna', 'Ida', 'Jonas', 'Klara', 'Leo', 'Mia', 'Noah', 'Olga', 'Paul', 'Rita', 'Sam', 'Tina', 'Udo', 'Vera', 'Willi', 'Xenia', 'Yusuf', 'Zoe', 'Arne', 'Bea', 'Chris', 'Dana', 'Erik', 'Fee', 'Gabi'];
function simHTML() {
  const o = (v, c, l) => `<option value="${v}"${String(v) === String(c) ? ' selected' : ''}>${l}</option>`, sel = (k, cur, opts) => `<select data-sc="${k}">${opts.map(([v, l]) => o(v, cur, l)).join('')}</select>`;
  const R = rounds(), dart = SP().counter, nw = SIM.src === 'new', own = S.players.length;
  if (SIM.np == null) SIM.np = own >= 3 ? 0 : 8; // Standard: so groß wie das echte Turnier
  const n = SIM.np || own, nums = [...new Set([4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 20, 24, 32].concat(own >= 3 ? [own] : []))].sort((a, b) => a - b);
  let prev = '';
  if (n >= 3) { if (S.mode === 'league') { const k = Math.min(S.lko, n); prev = `Liga mit ${n} Spielern, KO-Runde mit ${sizeFor(k)} Plätzen (${k} Spieler)`; }
    else { const gs = sizes(n), q = gs.reduce((a, x) => a + Math.min(S.adv, x), 0), ko = sizeFor(q); prev = `${gs.length} ${gs.length === 1 ? 'Gruppe' : 'Gruppen'} (${gs.join('/')}), ${q} kommen weiter, KO-Runde mit ${ko} Plätzen${ko > q ? (S.fill ? ' (aufgefüllt)' : ` (${ko - q} Freilose)`) : ''}`; } }
  return `<div class="gcard pmin simset"><p class="osmall">Spielt ein Turnier mit Zufallsergebnissen${dart ? ' und Dartcounter-Statistiken' : ''} durch. So kannst du alles vorher ausprobieren.</p>`
    + `<label>Was simulieren? <select data-sim="src">${o('new', SIM.src, 'Neues Testturnier mit diesen Einstellungen')}${S.phase === 'groups' || S.phase === 'ko' ? o('cont', SIM.src, 'Aktuelles Turnier weiterspielen') : ''}</select></label>`
    + (nw ? `<b class="osec">Turnier wie im echten Ablauf</b>`
      + `<label>Spieler <select data-sim="np">${own >= 3 ? o(0, SIM.np, 'meine Spielerliste (' + own + ')') : ''}${nums.map(v => o(v, SIM.np, v + ' Demo-Spieler' + (v === own ? ' (wie meine Liste)' : ''))).join('')}</select></label>`
      + `<label>Turnierform ${sel('mode', S.mode === 'league' ? 'league' : 'groups', [['groups', 'Gruppen + KO'], ['league', 'Liga + KO']])}</label>`
      + (S.mode === 'league'
        ? `<label>Spiele pro Spieler ${sel('lgames', S.lgames, [[2, 2], [3, 3], [4, 4]])}</label><label>KO-Teilnehmer ${sel('lko', S.lko, [[4, 4], [8, 8], [16, 16]])}</label>`
        : `<label>Gruppengröße höchstens ${sel('gsize', S.gsize, [3, 4, 5, 6, 7, 8].map(v => [v, v + ' Spieler']))}</label><label>Weiter pro Gruppe ${sel('adv', S.adv, [[1, 'der Beste'], [2, 'die besten 2'], [3, 'die besten 3'], [4, 'die besten 4']])}</label><label>Freie KO-Plätze auffüllen ${sel('fill', S.fill ? 1 : 0, [[1, 'ja'], [0, 'nein']])}</label><label>Einteilung ${sel('assign', S.assign === 'order' ? 'order' : 'random', [['random', 'zufällig'], ['order', 'reihum']])}</label>`)
      + (prev ? `<p class="osmall simprev">${prev}</p>` : '')
      + `<label>Punkte pro Sieg ${sel('pw', S.pw, [[1, 1], [2, 2], [3, 3]])}</label>`
      + (dart ? RN.map(([k, n]) => `<label>${n} <span class="simdc">${sel('r:' + k + ':start', R[k].start, [[301, 301], [501, 501], [701, 701]])}${sel('r:' + k + ':legs', R[k].legs, [1, 2, 3, 4, 5, 6, 7].map(v => [v, 'Best of ' + (2 * v - 1)]))}${sel('r:' + k + ':dout', R[k].dout ? 1 : 0, [[1, 'Double-Out'], [0, 'Single-Out']])}</span></label>`).join('') : '')
      : '<p class="osmall"><b>Achtung:</b> Offene Spiele dieses Turniers werden mit Zufallsergebnissen gefüllt. Vorher am besten „Speichern“ antippen.</p>')
    + `<b class="osec">Ablauf</b><label>Wie weit? <select data-sim="to">${o('g', SIM.to, 'Gruppenphase fertig')}${o('ko', SIM.to, 'bis KO-Start')}${o('q', SIM.to, 'bis Viertelfinale')}${o('h', SIM.to, 'bis Halbfinale')}${o('f', SIM.to, 'bis Finale')}${o('all', SIM.to, 'komplett mit Sieger')}</select></label>`
    + `<label>Höchstens Spiele <select data-sim="max">${[0, 1, 2, 3, 5, 10, 20, 50].map(v => o(v, SIM.max, v ? v + ' Spiele' : 'alle')).join('')}</select></label>`
    + `<label>Tempo <select data-sim="sp">${o('now', SIM.sp, 'sofort')}${o('slow', SIM.sp, '1 Spiel pro Sekunde')}${o('vslow', SIM.sp, '1 Spiel alle 3 Sekunden')}${o('step', SIM.sp, 'Schritt für Schritt (per Knopf)')}</select></label>`
    + (SIM.err ? `<p class="osmall" style="color:#b01a22">Letzter Fehler: ${esc(SIM.err)}</p>` : '')
    + `<div class="ovbtn">${SIM.run ? `<button class="red" data-d="simstop">Stoppen (${SIM.n} Spiele)</button><button data-d="simone">1 Spiel</button>` : `<button class="red" data-d="simgo">Testlauf starten</button>${S.phase === 'groups' || S.phase === 'ko' ? '<button data-d="simone">Nur 1 Spiel</button>' : ''}`}</div></div>`;
}
document.addEventListener('change', e => {
  const t = e.target; if (BOARD || !t.dataset) return;
  if (t.dataset.sim) { const k = t.dataset.sim; SIM[k] = k === 'max' || k === 'np' ? Math.max(0, +t.value || 0) : t.value; drawModal(); return; }
  const k = t.dataset.sc; if (!k) return;
  if (k.startsWith('r:')) { const [, rk, fld] = k.split(':'); rounds()[rk][fld] = fld === 'dout' ? t.value === '1' : +t.value; }
  else if (k === 'mode' || k === 'assign') S[k] = t.value; else if (k === 'fill') S.fill = t.value === '1'; else S[k] = +t.value;
  save(); drawModal();
});
const skill = n => { let h = 7; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 997; return 35 + h % 50; };
function simMatch(m) {
  const R = S.phase === 'ko' ? compute().length : 0, e = R - 1 - m.g;
  const k = m.isG ? 'v' : e === 0 ? 'f' : e === 1 ? 'h' : e === 2 ? 'q' : 'a', L = SP().counter ? rounds()[k].legs : 2 + Math.floor(Math.random() * 2);
  const [A, B] = m.p, sa = skill(A) + Math.random() * 30, sb = skill(B) + Math.random() * 30, aw = sa >= sb;
  let a = aw ? L : Math.floor(Math.random() * L), b = aw ? Math.floor(Math.random() * L) : L;
  if (!SP().counter && SP().draw && m.isG && Math.random() < .2) b = a;
  if (SP().counter) {
    const mk = (avg, won, legs) => { const n = Math.max(3, Math.round(legs * 501 / avg * (0.9 + Math.random() * .3))), t = Math.round(avg * n); return {t, n, m: Math.random() < avg / 250 ? 1 + (Math.random() < .2) : 0, h: won ? 40 + Math.floor(Math.random() * (avg > 70 ? 100 : 60)) : 0, l: won ? Math.max(9, Math.round(501 / avg * 3) + Math.floor(Math.random() * 6)) : 0}; };
    S.simu = 1; S.mst[m.id] = {p: [A, B], st: [mk(skill(A) + Math.random() * 15, a > 0, a + b), mk(skill(B) + Math.random() * 15, b > 0, a + b)]};
  }
  delete LIVE[m.id]; setRes(m.isG, m.key, a, b);
}
function simNew() { // neues Testturnier mit den gewählten Einstellungen
  ['winov', 'cer', 'evalp'].forEach(i => { const e = document.getElementById(i); if (e) e.remove(); });
  freeBoards();
  const NP = SIM.np || 8; if (SIM.np > 0 || S.players.length < 3) S.demo = 1, S.players = DEMO.slice(0, NP).concat(Array.from({length: Math.max(0, NP - DEMO.length)}, (_, i) => 'Spieler ' + (DEMO.length + i + 1)));
  if (S.mode !== 'league') S.mode = 'groups';
  if (S.assign === 'manual') S.assign = 'random';
  S.groups = []; S.fx = []; S.order = []; S.lucky = []; S.gres = {}; S.kres = {}; S.mst = {}; S.mavg = {}; S.tb = {}; S.wd = []; S.wd0 = []; S.seq = []; S.cel = 0; S.phase = 'setup';
  if (!S.name.trim()) S.name = 'Testturnier';
  startGroups();
}
function simOne() { // genau ein Schritt; gibt eine Meldung zurück, wenn das Ziel erreicht ist
  if (S.phase === 'setup' || S.phase === 'assign') { simNew(); return ''; }
  if (S.phase === 'groups') {
    const p = pending();
    if (p.length) { simMatch(p[0]); SIM.n++; return ''; }
    if (SIM.to === 'g') return 'Testlauf fertig: Gruppenphase komplett.';
    openTies().forEach(ns => { const w = ns[Math.floor(Math.random() * ns.length)]; ns.forEach(n => delete S.tb[n]); S.tb[w] = 1; });
    startKO(); return S.phase === 'ko' ? '' : 'Testlauf angehalten: Die KO-Runde konnte nicht starten.';
  }
  if (S.phase === 'ko') {
    if (SIM.to === 'ko') return 'Testlauf fertig: KO-Runde gestartet.';
    const p = pending(), R = compute().length, lim = {q: 2, h: 1, f: 0}[SIM.to];
    if (!p.length) return 'Testlauf fertig: Das Turnier ist entschieden.';
    if (lim != null && p.some(m => R - 1 - m.g <= lim)) return `Testlauf fertig: Als Nächstes kommt das ${['Finale', 'Halbfinale', 'Viertelfinale'][lim]}.`;
    simMatch(p[0]); SIM.n++; return '';
  }
  return 'Der Testlauf geht nur mit Gruppen- oder Ligaturnieren.';
}
function simBadge() {
  let bd = $('simbadge');
  if (!SIM.run) { if (bd) bd.remove(); return; }
  if (!bd) { bd = document.createElement('div'); bd.id = 'simbadge'; document.body.appendChild(bd);
    bd.onclick = e => { const b = e.target.closest('[data-sb]'); if (!b) return; const a = b.dataset.sb;
      if (a === 'stop') { SIM.run = false; simBadge(); drawModal(); } else if (a === 'one') simTick(true); else if (a === 'pause') { SIM.pause = !SIM.pause; simBadge(); if (!SIM.pause) simTick(); } }; }
  bd.innerHTML = `<span>Testlauf · ${SIM.n} Spiele${SIM.pause ? ' · Pause' : ''}</span>${SIM.sp === 'step' || SIM.pause ? '<button data-sb="one">1 Spiel</button>' : ''}${SIM.sp !== 'step' ? `<button data-sb="pause">${SIM.pause ? 'Weiter' : 'Pause'}</button>` : ''}<button data-sb="stop">Stopp</button>`;
}
let SIMT = 0;
function simTick(single) {
  clearTimeout(SIMT); if (!SIM.run || (SIM.pause && !single)) return;
  const stop = msg => { SIM.run = false; simBadge(); drawModal(); if (msg) setTimeout(() => alert(msg), 50); };
  if (SIM.max && SIM.n >= SIM.max) return stop(`Testlauf angehalten: ${SIM.n} Spiele gespielt.`);
  let msg = '';
  try { msg = simOne(); SIM.err = ''; }
  catch (e) { SIM.err = (e && e.message) || String(e); console.error('Testlauf', e); SIM.fails = (SIM.fails || 0) + 1; if (SIM.fails > 5) return stop('Testlauf abgebrochen wegen Fehler: ' + SIM.err); }
  if (msg) return stop(msg);
  simBadge(); if (OV && OV.k === 'set') drawModal();
  if (single || SIM.sp === 'step' || SIM.pause) return;
  SIMT = setTimeout(() => simTick(), SIM.sp === 'now' ? 0 : SIM.sp === 'vslow' ? 3000 : 1000);
}
function simStep() { simTick(); } // für ältere Aufrufe
function cerHTML() {
  const r = ranking();
  return `<p class="osmall">${r.done ? 'Das Turnier ist entschieden.' : 'Vorläufig: Das Turnier ist noch nicht entschieden.'} Urkunden als Bild (PNG) für jeden Spieler.</p>`
    + '<div class="ovbtn"><button class="red" data-d="cer">Siegerehrung zeigen</button><button class="red" data-d="eval">Auswertung mit QR-Code</button><button data-d="urk">Alle Urkunden laden</button><button data-d="urkp">Urkunden drucken</button></div><div class="ovbtn"><button class="red" data-d="endt">Turnier beenden, zurück zur Spielerliste</button></div>'
    + `<div class="urkl">${r.list.map(x => `<button data-d="urk1" data-n="${esc(x.n)}"><b>${x.pl}.</b> ${esc(x.n)}</button>`).join('')}</div>`;
}

$('dockt').onclick = () => { DOCKC = !DOCKC; drawModal(); };
/*@include start.js*/
/*@include online.js*/
// ---------- Passwort-Sperre (Dashboard) ----------
const PWH = 'c6f476b9f0ff469c3b107f73957f5b4724b1be73ea9aebf2868c25be79aff172'; // SHA-256 von 'cvjm-dart:' + Passwort
async function pwHash(p) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cvjm-dart:' + p)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
function pwGate(go) {
  let ok = false; try { ok = sessionStorage.getItem('cvjm-pw') === PWH; } catch (e) {}
  if (ok || /(^|; )cvjm_ok=1/.test(document.cookie)) return go(); // cvjm_ok: der Server hat das Passwort schon geprüft (functions/_middleware.js)
  document.body.classList.add('pwmode');
  const d = document.createElement('div'); d.id = 'pwgate';
  d.innerHTML = `<form><div class="pwlogo">${badge()}</div><h1 class="wm">${brandHTML}</h1><p>CVJM Dettingen · Bitte Passwort eingeben</p><input type="password" inputmode="numeric" autocomplete="current-password" aria-label="Passwort" placeholder="Passwort" autofocus><button>Weiter</button><p class="pwerr" hidden>Falsches Passwort.</p></form>`;
  document.body.appendChild(d);
  const f = d.querySelector('form'), i = d.querySelector('input');
  f.onsubmit = async e => { e.preventDefault(); let h = ''; try { h = await pwHash(i.value); } catch (x) {}
    if (h === PWH) { try { sessionStorage.setItem('cvjm-pw', h); } catch (x) {} d.remove(); document.body.classList.remove('pwmode'); go(); }
    else { d.querySelector('.pwerr').hidden = false; i.value = ''; f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake'); i.focus(); } };
  setTimeout(() => i.focus(), 50);
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// Browser-Zurück: einen Schritt in der App zurück statt die Seite zu verlassen
function appBack() {
  const ov = ['netw', 'mstat', 'dsgn', 'statp', 'winov', 'evalp', 'cer'].map(i => document.getElementById(i)).find(e => e);
  if (ov) { if (ov.id === 'netw') return; ov.remove(); return; } // laufendes Online-Spiel nicht aus Versehen schließen
  if (document.getElementById('pwgate') || BOARD) return;
  if (OV || MD) { if (OV) OV = null; else MD = null; drawModal(); render(); return; }
  if (H.view !== 'sport') return;
  if (S.phase === 'assign' && TAB() === 'tour') { S.phase = 'setup'; save(); render(); return; }
  if (SP().counter && TAB() !== 'home') { toTab('home'); return; }
  if (S.phase === 'setup' || !DCW.some(w => w.win && !w.win.closed)) goHub(); // Turnier bleibt gespeichert
}
try { if (!history.state || !history.state.trap) history.pushState({trap: 1}, '', location.href); } catch (e) {}
window.addEventListener('popstate', () => { appBack(); try { history.pushState({trap: 1}, '', location.href); } catch (e) {} });

// ---------- Statistik-Archiv: alle echten Spiele und Turniere dauerhaft speichern ----------
const ARK = () => 'cvjm-arc-' + H.sport;
function arcGet() { try { const a = JSON.parse(localStorage.getItem(ARK())); if (a && a.g && a.t) return a; } catch (e) {} return {g: {}, t: {}}; }
function arcPut(a) { arcSlim(a.g); try { localStorage.setItem(ARK(), JSON.stringify(a)); } catch (e) {} cloudSave(); }
function arcSlim(g) { // Trefferbilder brauchen Platz: nur die neuesten behalten (rund 400 Spiele). Hängt nur vom Inhalt ab, damit beim Abgleich alle Geräte dasselbe behalten
  let n = 0; Object.entries(g).filter(([, v]) => v.hb).sort((x, y) => y[1].ts - x[1].ts || (x[0] < y[0] ? 1 : -1)).forEach(([, v]) => { n += JSON.stringify(v.hb).length; if (n > 4e5) delete v.hb; });
  return g;
}
const hbGood = (hb, p) => Array.isArray(hb) && hb.length === p.length && hb.some(brOk) && hb.every(x => x === '' || brOk(x) && x.length < 2e4); // Trefferbilder aus dem Dartcounter
// Gleicher Name = gleicher Spieler, auch bei anderer Groß-/Kleinschreibung oder Leerzeichen
const nkey = n => String(n).normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
// Figuren: jeder Spieler hat eine, ohne Auswahl eine aus der Crew nach dem Namen. S.emo: Name -> Figur, S.emt: Name -> wann ausgesucht (für den Abgleich mit anderen Laptops)
function figOf(n) {
  const v = fgLv(n); if (v) return FGCREW[v - 1];
  const E = S.emo || (S.emo = {}), k = nkey(n), T = S.emt || (S.emt = {}); if (figOk(E[k]) && (T[k] || FGCREW.includes(E[k]))) return E[k]; // T fehlt: vor den neuen Bildern automatisch vergeben, dann neu vergeben
  T[k] = 1; // 1 = automatisch, zählt im Abgleich mehr als die alten Figuren und weniger als jede ausgesuchte
  return E[k] = figStd(n, S.players.filter(p => nkey(p) !== k).map(p => E[nkey(p)]));
}
const badge = () => `<div class="badge" aria-hidden="true">${boardSVG()}${figCut('luigi')}</div>`; // Zeichen der App: Luigi vor der Scheibe
const fig = (n, cls) => figSVG(figOf(n), cls), nam = n => esc(figName(n)); // nam: Name zum Anzeigen, Dartbots heißen wie ihre Figur
function figPick(n, v) { if (!figOk(v)) return; const k = nkey(n); (S.emo = S.emo || {})[k] = v; (S.emt = S.emt || {})[k] = Date.now(); save(); }
const figGrid = (sel, d) => `<div class="figg">${FGPL.map(k => `<button data-d="${d}" data-v="${k}" aria-pressed="${k === sel}">${figSVG(k)}<span>${FGF[k][0]}</span></button>`).join('')}</div>`;
function figsHTML() { // Fenster: Figur für einen Spieler aussuchen
  const P = S.players, n = OV.n;
  if (n == null) return `<h3>Figuren</h3><div class="ovb"><p class="osmall">Spieler antippen und eine Figur aussuchen.</p><div class="figp">${P.map((p, i) => `<button data-d="fig" data-i="${i}">${fig(p)}<span>${esc(p)}</span></button>`).join('')}</div><div class="ovbtn"><button data-d="ovclose">Fertig</button></div></div>`;
  return `<h3>Figur für ${esc(n)}</h3><div class="ovb">${figGrid(figOf(n), 'figset')}<div class="ovbtn"><button data-d="figs">Zurück</button></div></div>`;
}
function arcAll() { // Archiv für die Anzeige: ohne gelöschte Einträge, dazu ältere Spaßmodus-Spiele, die nur in der Trainingsliste stehen
  const a = arcGet(), g = Object.fromEntries(Object.entries(a.g).filter(([, v]) => !v.x && v.p && v.ls)), da = new Set(Object.keys(a.g).map(k => k.split('|s:')[1])), cut = syLoad().c[1];
  Object.entries(S.sgs || {}).forEach(([k, v]) => { if (v.done && v.ls && v.fs && v.gm !== 'cam' && !da.has(k) && +k > cut) g['|s:' + k] = {ts: +k, tid: 0, fr: 1, p: v.names, ls: v.ls, st: [], fs: v.fs, t: GMN[v.gm] || ''}; });
  return {g, t: a.t};
}
function arcHand(id, isG, key, r) { // von Hand eingetragenes Turnier-Ergebnis: zählt als Spiel und Sieg, aber ohne Würfe
  if (BOARD || !SP().counter || S.demo || S.simu) return;
  const a = arcGet(), k = S.tid + '|' + id, old = a.g[k]; let p;
  if (isG) { const [gi, i, j] = key.split(':').map(Number); p = [S.groups[gi][i], S.groups[gi][j]]; } else { const [rr, m] = key.split('-').map(Number), x = compute()[rr][m]; p = [x.a, x.b]; }
  if (okG(r) && p[0] && p[1]) {
    const same = old && !old.x && old.p.join('|') === p.join('|');
    a.g[k] = Object.assign({tid: S.tid, tn: S.name.trim() || SP().name, fr: 0, p, st: []}, same ? old : {}, {ts: Date.now(), ls: [r.a, r.b]});
  } else if (old && !old.x && !old.st.length) a.g[k] = {ts: Date.now(), tid: S.tid, tn: old.tn, fr: 0, p: old.p, ls: [], st: [], x: 1}; // Eintrag wieder gelöscht
  else return;
  arcPut(a);
}
function arcGame(id, p, ls, st, fs, t, hb) {
  if (BOARD || !(Array.isArray(st) || Array.isArray(fs)) || !p || t === GMN.cam) return;
  const a = arcGet(), single = id[0] === 's', k = S.tid + '|' + id;
  a.g[k] = {ts: Date.now(), tid: single ? 0 : S.tid, tn: single ? 'Trainingsmodus' : (S.name.trim() || SP().name), fr: single ? 1 : 0, p, ls: ls || [], st: st || []}; if (fs) { a.g[k].fs = fs; a.g[k].t = t || ''; } if (hbGood(hb, p)) a.g[k].hb = hb;
  arcPut(a);
}
function arcTour() {
  const {done, list} = ranking(); if (!done) return;
  const a = arcGet(); a.t[S.tid] = {ts: Date.now(), name: S.name.trim() || SP().name, n: S.players.length, list: list.slice(0, 8)}; arcPut(a);
}
function arcMerge(b) { if (!b || !b.g) return; const M = syLoad(); if (M.c[1]) { M.c = [Date.now(), 0]; sySave(M); } const a = arcGet(); Object.assign(a.g, b.g); Object.assign(a.t, b.t || {}); arcPut(a); }

// ---------- Statistik zu einem einzelnen Spiel ----------
function gameStats(id, p, d) { // nach jedem Spiel: für Turnier und Archiv merken
  if (!Array.isArray(d.st)) { if (Array.isArray(d.fs)) arcGame(id, p, d.ls || [d.a, d.b], null, d.fs, GMN[d.gm], d.hb); return; }
  if (id[0] !== 's' && !p.some(ISBOT)) S.mst[id] = {p, st: d.st};
  arcGame(id, p, d.ls || [d.a, d.b], d.st, null, '', d.hb);
}
function tourStat(id) { // Spiel aus dem laufenden Turnier
  const m = S.mst[id]; if (!m || !Array.isArray(m.st) || id[0] === 's') return null;
  const r = (id[0] === 'g' ? S.gres : S.kres)[id.slice(2)] || {};
  return {p: m.p, st: m.st, ls: [r.a, r.b].map(v => v == null ? '–' : v), hb: (arcGet().g[S.tid + '|' + id] || {}).hb};
}
function singleStat(key) { // Trainingsmodus; ältere Spiele stehen nur im Archiv
  const g = S.sgs[key]; if (!g) return null;
  const a = arcGet().g, k = Object.keys(a).find(k => k.endsWith('|s:' + key));
  if (g.st || g.fs) return {p: g.names, ls: g.ls, st: g.st, fs: g.fs, t: sfmt(g), ts: +key, hb: k && a[k].hb};
  return k ? a[k] : null;
}
const arcName = g => g.fr ? 'Trainingsmodus' : g.tn || ''; // ältere Einträge heißen im Speicher noch „Freies Spiel“
const msRow = (id, g) => `<div class="am"><span>${g.p.map((n, i) => nam(n) + ' <b>' + esc(g.ls[i] == null ? '–' : g.ls[i]) + '</b>').join(' · ')}</span>${(g.st && g.st.length) || g.fs ? `<button data-ms="${esc(id)}">Statistik</button>` : '<i>von Hand eingetragen</i>'}</div>`;
function gamesList(a, G, sel) { // alle gespeicherten Spiele, neueste zuerst
  const in_ = new Set(G), mx = 20 * ((STF.n || 0) + 1);
  const L = Object.entries(a.g).filter(([, g]) => in_.has(g) && (!sel || g.p.some(n => nkey(n) === nkey(sel.n)))).sort((x, y) => y[1].ts - x[1].ts);
  return `<section class="stc"><h3>Einzelne Spiele${sel ? ' · ' + esc(sel.n) : ''} <small>(${L.length})</small></h3><div class="mslist">${L.slice(0, mx).map(([k, g]) => `<small>${new Date(g.ts).toLocaleDateString('de-DE')} · ${esc(arcName(g))}</small>` + msRow('a:' + k, g)).join('') || '<p class="stempty">Noch keine Spiele gespeichert.</p>'}</div>${L.length > mx ? '<button data-s="more">Mehr anzeigen</button>' : ''}</section>`;
}
function showMatch(g, again) {
  const old = document.getElementById('mstat'); if (old) old.remove();
  const fun = g.fs && !(g.st && g.st.length), Q = fun ? g.fs : g.st || [], pc = (x, y) => y ? Math.round(x / y * 100) + ' %' : '–', n0 = k => [q => q[k] || 0, q => q[k] || 0];
  const av = q => q.d ? q.t / q.d * 3 : q.n ? q.t / q.n : 0, f9 = q => q.fd ? q.f / q.fd * 3 : 0, f1 = v => v ? v.toFixed(1) : '–';
  const ST = !fun && Q.some(q => q && q.lg != null); // Spiel mit Sets: Ergebnis in Sets, Legs extra
  const R = fun ? [['Darts', q => q.d || 0, () => 0], ['Treffer', ...n0('h')], ['Trefferquote', q => pc(q.h, q.d), q => q.d ? q.h / q.d : 0]].concat(Q.some(q => q.s) ? [['Punkte', ...n0('s')]] : [])
    : [...(ST ? [['Legs', ...n0('lg')]] : []), ['3-Dart-Average', q => f1(av(q)), av], ['First 9', q => f1(f9(q)), f9], ['Checkout', q => q.ca ? pc(q.ch, q.ca) + ` (${q.ch || 0}/${q.ca})` : '–', q => q.ca ? q.ch / q.ca : 0], ['180er', ...n0('m')], ['140+', ...n0('c4')], ['100+', ...n0('c1')],
      ['Höchstes Finish', q => q.h || '–', q => q.h || 0], ['Bestes Leg', q => q.l ? q.l + ' Darts' : '–', q => q.l ? 1000 - q.l : 0], ['Darts gesamt', q => q.d || '–', () => 0]];
  const ls = g.p.map((_, i) => g.ls && g.ls[i] != null ? g.ls[i] : '–'), top = Math.max(...ls.map(Number).filter(Number.isFinite), 0);
  const hc = hbGood(g.hb, g.p) ? g.p.map((n, i) => g.hb[i] ? brKarte(nam(n), g.hb[i], '', fun) : '').join('') : '';
  const d = document.createElement('div'); d.id = 'mstat';
  d.innerHTML = `<div class="msc${hc ? ' mb' : ''}" role="dialog" aria-label="Statistik zum Spiel"><h2>Statistik</h2>${g.t || g.ts ? `<p>${[g.t || arcName(g), g.ts ? new Date(g.ts).toLocaleString('de-DE', {dateStyle: 'short', timeStyle: 'short'}) : ''].filter(Boolean).map(esc).join(' · ')}</p>` : ''}
    <div class="msg"><div class="mst"><table><tr><th></th>${g.p.map((n, i) => `<th${top > 0 && +ls[i] === top && ls.filter(v => +v === top).length === 1 ? ' class="sg"' : ''}>${fig(n)}${nam(n)}</th>`).join('')}</tr>${fun ? '' : `<tr class="lg"><td>${ST ? 'Sets' : 'Legs'}</td>${ls.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`}
    ${R.map(([t, f, v]) => { const m = Math.max(...g.p.map((_, i) => v(Q[i] || {}))); return `<tr><td>${t}</td>${g.p.map((_, i) => `<td class="${m > 0 && v(Q[i] || {}) === m ? 'hi' : ''}">${f(Q[i] || {})}</td>`).join('')}</tr>`; }).join('')}</table></div>
    ${hc ? `<div class="brs">${hc}</div>` : ''}</div>${hc && !fun ? `<p class="brh">${BRERKL}</p>` : ''}<div class="msb">${again ? '<button data-x="again">Spiel öffnen / korrigieren</button>' : ''}<button class="red" data-x="1">Schließen</button></div></div>`;
  d.onclick = e => { const b = e.target.closest('[data-x]'); if (b || e.target === d) { d.remove(); if (b && b.dataset.x === 'again') again(); } };
  document.body.appendChild(d);
}
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-ms]'); if (!b) return; const v = b.dataset.ms, id = v.slice(2);
  const g = v[0] === 'a' ? arcAll().g[id] : v[0] === 'b' ? boardHist()[+id] : v[0] === 's' ? singleStat(id) : tourStat(v);
  if (g) showMatch(g);
});
// Scheibe: die letzten Spiele bleiben auf dem iPad, auch nach dem Neuladen
function boardHist() { try { const a = JSON.parse(localStorage.getItem('cvjm-bhist')); if (Array.isArray(a)) return a; } catch (e) {} return []; }
function boardKeep(g) { try { localStorage.setItem('cvjm-bhist', JSON.stringify([g].concat(boardHist()).slice(0, 10))); } catch (e) {} }

let STF = {tr: 'all', pl: '', so: 'avg', ha: 'p', hz: ''}; // ha: Treffer als Punkte oder Felder, hz: letzte 10 Spiele oder alle
function arcStats(a) { // Spielerwerte über alle (gefilterten) Spiele
  const P = {}, G = Object.values(a.g).filter(g => !TRT.includes(g.t)).filter(g => STF.tr === 'all' || (STF.tr === 'fr' ? g.fr : STF.tr === 'bot' ? g.p.some(ISBOT) : STF.tr === 'nobot' ? !g.p.some(ISBOT) : String(g.tid) === STF.tr)).sort((x, y) => x.ts - y.ts);
  G.forEach(g => { const mx = Math.max(...g.ls.map(Number).filter(Number.isFinite), 0);
    g.p.forEach((n, i) => { if (ISBOT(n)) return; const q = g.st[i] || {}, k = nkey(n), x = P[k] = P[k] || {n, sp: 0, tr: 0, w: 0, t: 0, z: 0, d: 0, f: 0, fd: 0, ca: 0, ch: 0, m: 0, c4: 0, c1: 0, h: 0, l: 0, hist: [], hb: []};
      x.n = n; x.sp++; if (g.fr) x.tr++; if (mx > 0 && +g.ls[i] === mx && g.ls.filter(v => +v === mx).length === 1) x.w++;
      x.t += q.t || 0; x.z += q.n || 0; x.d += q.d || 0; x.f += q.f || 0; x.fd += q.fd || 0; x.ca += q.ca || 0; x.ch += q.ch || 0;
      x.m += q.m || 0; x.c4 += q.c4 || 0; x.c1 += q.c1 || 0; x.h = Math.max(x.h, q.h || 0); if (q.l && (!x.l || q.l < x.l)) x.l = q.l;
      const av = q.d ? q.t / q.d * 3 : q.n ? q.t / q.n : 0; if (av) x.hist.push({ts: g.ts, v: av});
      if (!g.fs && hbGood(g.hb, g.p) && g.hb[i]) x.hb.push({ts: g.ts, x: g.hb[i]}); }); });
  Object.values(P).forEach(x => { x.avg = x.d ? x.t / x.d * 3 : x.z ? x.t / x.z : 0; x.f9 = x.fd ? x.f / x.fd * 3 : 0; x.co = x.ca ? x.ch / x.ca * 100 : 0; x.wq = x.sp ? x.w / x.sp * 100 : 0; });
  return {P, G};
}
function hitsHTML(x, kp) { // Trefferbild eines Spielers über mehrere Spiele, nur 301/501/701
  if (!x.hb.length) return `<section class="stc"><h3>Trefferbild</h3><p class="stempty">Noch keine Treffer gespeichert. Das Board füllt sich ab dem nächsten Spiel, wenn die Kameras zählen oder ihr jeden Dart einzeln eintippt.</p></section>`;
  const L = STF.hz === 'all' ? x.hb : x.hb.slice(-10), s = L.map(h => h.x).join('|'), i = brInfo(s), pc = f => Math.round(i.D.filter(f).length / i.n * 100) + ' %', mm = x.hb.map(h => ({ts: h.ts, v: brInfo(h.x).mm})).filter(p => p.v);
  const tg = (k, v, t) => `<button data-hb="${k}:${v}" aria-pressed="${STF[k] === v}">${t}</button>`, pos = i.D.some(d => d.x != null);
  return `<section class="stc"><h3>Trefferbild <small>(${L.length === 1 ? '1 Spiel' : L.length + ' Spiele'}, ${i.n} Darts, ohne Spaßmodi)</small></h3><div class="hbz"><div class="hbb">${brBild(s, STF.ha)}</div><div class="hbi">
    <div class="hbt">${pos ? `<span class="seg2">${tg('ha', 'p', 'Punkte')}${tg('ha', 'f', 'Felder')}</span>` : ''}${x.hb.length > 10 ? `<span class="seg2">${tg('hz', '', 'Letzte 10 Spiele')}${tg('hz', 'all', 'Alle')}</span>` : ''}</div>
    <div class="stkp">${kp(i.mm ? i.mm + ' mm' : '–', 'Streuung')}${kp(i.z ? Math.round(i.t / i.z * 100) + ' %' : '–', 'T20 getroffen')}${kp(pc(d => d.f[0] === 'T'), 'Triple')}${kp(pc(d => d.f[0] === 'D' && d.f !== 'D25'), 'Double')}${kp(pc(d => d.f.endsWith('25')), 'Bull')}${kp(pc(d => d.f === 'M0'), 'Daneben')}</div>
    ${brTipp(i) ? `<p class="hbp">${brTipp(i)}</p>` : ''}<p class="brh">${BRERKL}</p></div></div>${mm.length > 1 ? `<h3 class="hbv">Streuung je Spiel <small>(in mm, je tiefer die Linie, desto genauer)</small></h3>${svgLine(mm, v => v + ' mm')}` : ''}</section>`;
}
const svgBars = (rows, fmt, col) => { // waagerechte Balken: [[name, wert]]
  if (!rows.length) return '<p class="stempty">Noch keine Daten.</p>';
  const mx = Math.max(...rows.map(r => r[1]), 1), H = 30;
  return `<svg viewBox="0 0 600 ${rows.length * H + 4}" class="stsvg" role="img">${rows.map((r, i) => `<text x="150" y="${i * H + 20}" text-anchor="end" class="stl">${esc(r[0])}</text><rect x="160" y="${i * H + 5}" width="${Math.max(2, (r[1] / mx) * 370)}" height="20" fill="${col}"><title>${esc(r[0])}: ${fmt(r[1])}</title></rect><text x="${166 + (r[1] / mx) * 370}" y="${i * H + 20}" class="stv">${fmt(r[1])}</text>`).join('')}</svg>`;
};
const svgLine = (pts, f = v => 'Ø ' + v.toFixed(1), st = 20) => { // Verlauf: Schnitt pro Spiel
  if (pts.length < 2) return '<p class="stempty">Für einen Verlauf braucht es mindestens 2 Spiele.</p>';
  const W = 1100, Ht = 230, L = 40, mx = Math.ceil(Math.max(...pts.map(p => p.v)) / st) * st || st, X = i => L + i * (W - L - 10) / (pts.length - 1), Y = v => Ht - 24 - v / mx * (Ht - 40);
  let g = ''; for (let v = 0; v <= mx; v += mx / 4) g += `<line x1="${L}" x2="${W - 10}" y1="${Y(v)}" y2="${Y(v)}" class="stg"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="stv">${Math.round(v)}</text>`;
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 ${W} ${Ht}" class="stsvg stline" role="img">${g}<path d="${d}" fill="none" stroke="#d3202a" stroke-width="3" stroke-linejoin="round"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.v)}" r="4" fill="#d3202a"><title>${new Date(p.ts).toLocaleDateString('de-DE')}: ${f(p.v)}</title></circle>`).join('')}<text x="${L}" y="${Ht - 4}" class="stv">Spiel 1</text><text x="${W - 10}" y="${Ht - 4}" text-anchor="end" class="stv">Spiel ${pts.length}</text></svg>`;
};
// Saison-Rangliste: 3 Punkte für einen Sieg, 1 fürs Mitspielen. Es zählen Turnier und Trainingsmodus ab 2 Spielern, ohne Dartbots und Trainingsprogramme
const SAI = {m: ['Monat', 1], q: ['Quartal', 3], h: ['Halbjahr', 6], j: ['Jahr', 12]};
function saison(a, art, z) { // z: 0 = jetzt, -1 = davor
  const d = new Date(), w = SAI[art][1], m = (Math.floor(d.getMonth() / w) + z) * w, von = new Date(d.getFullYear(), m, 1), bis = new Date(d.getFullYear(), m + w, 1), q = von.getMonth() / w + 1, y = von.getFullYear(), P = {}; let n = 0;
  Object.values(a.g).forEach(g => { if (g.ts < +von || g.ts >= +bis || g.p.length < 2 || g.p.some(ISBOT) || TRT.includes(g.t)) return;
    const L = g.p.map((_, i) => +g.ls[i]), mx = Math.max(...L.filter(Number.isFinite), 0), one = L.filter(v => v === mx).length === 1; n++;
    g.p.forEach((p, i) => { const x = P[nkey(p)] = P[nkey(p)] || {sp: 0, w: 0, t: 0, d: 0, ts: 0}, s = (g.st || [])[i] || {}, win = mx > 0 && one && L[i] === mx; if (g.ts >= x.ts) { x.n = p; x.ts = g.ts; } x.sp++; if (win) x.w++; if (s.d) { x.t += s.t || 0; x.d += s.d; } }); });
  const R = Object.values(P).map(x => ({...x, pk: x.sp + 2 * x.w, avg: x.d ? x.t / x.d * 3 : 0})).sort((x, y) => y.pk - x.pk || y.w - x.w || y.avg - x.avg || x.n.localeCompare(y.n, 'de'));
  R.forEach((x, i) => { const v = R[i - 1]; x.pl = v && v.pk === x.pk && v.w === x.w && v.avg === x.avg ? v.pl : i + 1; });
  return {R, n, t: art === 'm' ? von.toLocaleDateString('de-DE', {month: 'long', year: 'numeric'}) : art === 'j' ? 'Jahr ' + y : `${q}. ${SAI[art][0]} ${y}`};
}
function saisonHTML(a) {
  const {R, n, t} = saison(a, STF.sa || 'q', STF.sz || 0);
  return `<section class="stc" id="saison"><h3>Saison-Rangliste <small>(${esc(t)}, ${n} ${n === 1 ? 'Spiel' : 'Spiele'})</small></h3><div class="hbt"><span class="seg2">${Object.entries(SAI).map(([k, v]) => `<button data-sa="${k}" aria-pressed="${(STF.sa || 'q') === k}">${v[0]}</button>`).join('')}</span><span class="seg2"><button data-sz="-1">Davor</button><button data-sz="1"${STF.sz ? '' : ' disabled'}>Danach</button></span></div>
    ${R.length ? `<div class="sttw"><table class="stt"><thead><tr><th>Spieler</th><th>Punkte</th><th>Spiele</th><th>Siege</th><th>Ø</th></tr></thead><tbody>${R.map(x => `<tr><td>${x.pl}. ${fig(x.n)}${esc(x.n)}</td><td><b>${x.pk}</b></td><td>${x.sp}</td><td>${x.w}</td><td>${x.avg ? x.avg.toFixed(1) : '–'}</td></tr>`).join('')}</tbody></table></div><p class="brh">Sieg 3 Punkte, sonst 1 Punkt fürs Mitspielen. Bei Gleichstand zählen die Siege, dann der Schnitt.</p>` : '<p class="stempty">In dieser Zeit wurde noch nicht gegeneinander gespielt.</p>'}</section>`;
}
function trainHTML(x) { // Fortschritt eines Spielers in den Trainingsprogrammen
  const K = TRN.filter(k => x && x[k]); if (!K.length) return '';
  return K.map(k => { const L = x[k], b = Math.max(...L.map(p => p.v)), l = L.slice(-5), d = l.reduce((s, p) => s + p.v, 0) / l.length; return `<section class="stc"><h3>${GMN[k]} <small>(${L.length} mal)</small></h3><div class="stkp"><div class="stk"><b>${b}</b><span>Rekord</span></div><div class="stk"><b>${L[L.length - 1].v}</b><span>Zuletzt</span></div><div class="stk"><b>${d.toFixed(1)}</b><span>Schnitt der letzten ${l.length}</span></div></div>${L.length > 1 ? svgLine(L.slice(-50), trF[k], k === 'chk' ? 4 : 20) : ''}</section>`; }).join('');
}
function showStats() {
  OV = null; drawModal(); const old = document.getElementById('statp'); if (old) old.remove();
  const d = document.createElement('div'); d.id = 'statp'; document.body.appendChild(d);
  const draw = () => {
    const a = arcAll(), {P, G} = arcStats(a), TD = trData(a); Object.entries(TD).forEach(([k, x]) => { if (!P[k]) P[k] = {n: x.n, sp: 0, tr: 0, w: 0, wq: 0, avg: 0, f9: 0, co: 0, ca: 0, ch: 0, m: 0, c4: 0, c1: 0, h: 0, l: 0, hist: [], hb: [], nur: 1}; });
    const L = Object.values(P).filter(x => x.sp || x.nur), T = Object.entries(a.t).sort((x, y) => y[1].ts - x[1].ts);
    const tids = [...new Set(Object.values(a.g).filter(g => !g.fr).map(g => String(g.tid)))].map(id => { const g = Object.values(a.g).find(x => String(x.tid) === id); return [id, (a.t[id] ? a.t[id].name : g.tn) + ' · ' + new Date(g.ts).toLocaleDateString('de-DE')]; });
    const SO = {avg: x => x.avg, f9: x => x.f9, co: x => x.co, m: x => x.m, w: x => x.wq, sp: x => x.sp, h: x => x.h};
    L.sort((x, y) => (SO[STF.so] || SO.avg)(y) - (SO[STF.so] || SO.avg)(x));
    const kp = (v, l) => `<div class="stk"><b>${v}</b><span>${l}</span></div>`, f1 = v => v ? v.toFixed(1) : '–';
    const sel = STF.pl && P[nkey(STF.pl)] || null, th = (k, l) => `<th data-so="${k}" class="${STF.so === k ? 'on' : ''}">${l}</th>`;
    d.innerHTML = `<div class="evh"><div><h2>Statistik</h2><p>Turnier und Training zusammen, gleicher Name zählt als ein Spieler (ohne Testlauf) · ${G.length} Spiele</p></div><div class="evb">
      <select data-st="tr"><option value="all">Alle Spiele</option><option value="fr"${STF.tr === 'fr' ? ' selected' : ''}>Nur Trainingsmodus</option><option value="nobot"${STF.tr === 'nobot' ? ' selected' : ''}>Ohne Dartbots</option><option value="bot"${STF.tr === 'bot' ? ' selected' : ''}>Nur gegen Dartbots</option>${tids.map(([id, n]) => `<option value="${id}"${STF.tr === id ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select>
      <button data-s="exp">Exportieren</button><button data-s="imp">Importieren</button><button data-s="del" class="ghost">Archiv löschen</button><button data-s="x" class="red">Schließen</button></div></div>
      <div class="stkp">${kp(T.length, 'Turniere')}${kp(G.length, 'Spiele')}${kp(L.length, 'Spieler')}${kp(L.reduce((s, x) => s + x.m, 0), '180er')}${kp(L.length ? Math.max(...L.map(x => x.avg)).toFixed(1) : '–', 'Bester Ø')}${kp(L.length ? Math.max(...L.map(x => x.h)) || '–' : '–', 'Höchstes Finish')}</div>
      ${saisonHTML(a)}
      <div class="stgrid"><section class="stc"><h3>Schnitt mit 3 Darts</h3>${svgBars(L.filter(x => x.avg).slice().sort((x, y) => y.avg - x.avg).slice(0, 12).map(x => [x.n, x.avg]), f1, '#d3202a')}</section>
      <section class="stc"><h3>Siege</h3>${svgBars(L.filter(x => x.w).slice().sort((x, y) => y.w - x.w).slice(0, 12).map(x => [x.n, x.w]), v => v, '#fff')}</section>
      <section class="stc"><h3>180er</h3>${svgBars(L.filter(x => x.m).slice().sort((x, y) => y.m - x.m).slice(0, 12).map(x => [x.n, x.m]), v => v, '#e0a800')}</section>
      <section class="stc"><h3>Turniersieger</h3>${T.length ? '<ol class="stw">' + T.map(([, t]) => `<li><b>${esc((t.list.find(x => x.pl === 1) || {}).n || '–')}</b><span>${esc(t.name)} · ${new Date(t.ts).toLocaleDateString('de-DE')} · ${t.n} Spieler</span></li>`).join('') + '</ol>' : '<p class="stempty">Noch kein Turnier zu Ende gespielt.</p>'}</section></div>
      <section class="stc"><h3>Alle Spieler <small>(Spalte antippen zum Sortieren, Name antippen für Details)</small></h3><div class="sttw"><table class="stt"><thead><tr><th>Spieler</th>${th('sp', 'Spiele')}${th('w', 'Siegquote')}${th('avg', 'Ø')}${th('f9', 'Erste 9')}${th('co', 'Checkout')}${th('m', '180')}<th>140+</th><th>100+</th>${th('h', 'Höchstes Finish')}<th>Bestes Leg</th></tr></thead><tbody>
      ${L.map(x => `<tr class="${sel === x ? 'on' : ''}"><td><a href="#" data-pl="${esc(x.n)}">${fig(x.n)}${esc(x.n)}</a></td><td>${x.sp}</td><td>${Math.round(x.wq)} % (${x.w})</td><td><b>${f1(x.avg)}</b></td><td>${f1(x.f9)}</td><td>${x.ca ? Math.round(x.co) + ' %' : '–'}</td><td>${x.m}</td><td>${x.c4}</td><td>${x.c1}</td><td>${x.h || '–'}</td><td>${x.l ? x.l + ' Darts' : '–'}</td></tr>`).join('') || '<tr><td colspan="11">Noch keine Spiele gespeichert.</td></tr>'}</tbody></table></div></section>
      ${sel ? `<section class="stc" id="stpl"><h3 class="stf">${fig(sel.n)}<span>${esc(sel.n)}<small>Schnitt pro Spiel</small></span></h3>${svgLine(sel.hist)}<div class="stkp">${kp(sel.sp, 'Spiele')}${kp(sel.sp - sel.tr, 'davon Turnier')}${kp(sel.tr, 'davon Training')}${kp(sel.w, 'Siege')}${kp(f1(sel.avg), 'Ø')}${kp(f1(sel.f9), 'Erste 9')}${kp(sel.ca ? Math.round(sel.co) + ' %' : '–', 'Checkout (' + sel.ch + '/' + sel.ca + ')')}${kp(sel.m, '180er')}${kp(sel.c4, '140+')}${kp(sel.c1, '100+')}${kp(sel.h || '–', 'Höchstes Finish')}${kp(sel.l ? sel.l + ' Darts' : '–', 'Bestes Leg')}</div></section>${trainHTML(TD[nkey(sel.n)])}${hitsHTML(sel, kp)}` : ''}
      ${gamesList(a, G, sel)}`;
  };
  d.onchange = e => { if (e.target.dataset.st === 'tr') { STF.tr = e.target.value; draw(); } };
  d.onclick = e => {
    const so = e.target.closest('[data-so]'); if (so) { STF.so = so.dataset.so; draw(); return; }
    const pl = e.target.closest('[data-pl]'); if (pl) { e.preventDefault(); STF.n = 0; STF.pl = STF.pl === pl.dataset.pl ? '' : pl.dataset.pl; draw(); if (STF.pl) setTimeout(() => { const v = d.querySelector('#stpl'); if (v) v.scrollIntoView({behavior: 'smooth'}); }, 50); return; }
    const sz = e.target.closest('[data-sa],[data-sz]'); if (sz) { if (sz.dataset.sa) { STF.sa = sz.dataset.sa; STF.sz = 0; } else STF.sz = Math.min(0, (STF.sz || 0) + +sz.dataset.sz); const y = d.scrollTop; draw(); d.scrollTop = y; return; }
    const ht = e.target.closest('[data-hb]'); if (ht) { const [k, v] = ht.dataset.hb.split(':'); STF[k] = v; const y = d.scrollTop; draw(); d.scrollTop = y; return; }
    const b = e.target.closest('[data-s]'); if (!b) return; const s = b.dataset.s;
    if (s === 'x') d.remove();
    else if (s === 'more') { STF.n = (STF.n || 0) + 1; draw(); }
    else if (s === 'exp') { const u = URL.createObjectURL(new Blob([JSON.stringify(arcGet())], {type: 'application/json'})), l = document.createElement('a'); l.href = u; l.download = 'statistik-' + H.sport + '-' + new Date().toISOString().slice(0, 10) + '.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
    else if (s === 'imp') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = () => { const f = i.files[0]; if (!f) return; f.text().then(x => { try { const o = JSON.parse(x); if (!o.g) throw 0; arcMerge(o); draw(); alert(Object.keys(o.g).length + ' Spiele importiert.'); } catch (er) { alert('Diese Datei ist keine Statistik-Datei.'); } }); }; i.click(); }
    else if (s === 'del') { if (confirm('Wirklich das ganze Statistik-Archiv löschen?\nDas kann nicht rückgängig gemacht werden. Tipp: vorher „Exportieren“ antippen.')) { const M = syLoad(); M.c = [Date.now(), Date.now()]; sySave(M); arcPut({g: {}, t: {}}); STF.pl = ''; draw(); } }
  };
  draw();
}

// Spieler im laufenden Turnier umbenennen: Name überall ersetzen (Gruppen, Baum, Ergebnisse, Statistik, Scheiben)
function renamePlayer(o, n) {
  n = (n || '').trim().replace(/\s+/g, ' ');
  if (!o || !S.players.includes(o)) return 'Diesen Spieler gibt es nicht.';
  if (!n) return 'Bitte einen neuen Namen eingeben.';
  if (n === o) return '';
  if (S.players.some(x => x.toLowerCase() === n.toLowerCase() && x !== o)) return '„' + n + '“ gibt es schon. Bitte einen anderen Namen wählen.';
  if (/^Dartbot \d+$/i.test(n)) return 'Dieser Name ist für den Dartbot reserviert.';
  const sw = v => { // Werte und Schlüssel ersetzen
    if (Array.isArray(v)) return v.map(sw);
    if (v && typeof v === 'object') { const r = {}; Object.keys(v).forEach(k => { r[k === o ? n : k] = sw(v[k]); }); return r; }
    return v === o ? n : v;
  };
  ['players', 'groups', 'order', 'lucky', 'sel', 'wd', 'wd0', 'am', 'mst', 'mavg', 'tb', 'seq', 'sgs', 'gres', 'kres', 'fx'].forEach(k => { if (S[k] != null) S[k] = sw(S[k]); });
  Object.keys(LIVE).forEach(k => { LIVE[k] = sw(LIVE[k]); });
  Object.values(SES).forEach(x => { if (x.mi) x.mi = sw(x.mi); }); saveSes();
  DCW.forEach(w => { if (w.p) w.p = sw(w.p); });
  const a = arcGet(); Object.values(a.g).forEach(g => { g.p = g.p.map(x => nkey(x) === nkey(o) ? n : x); }); Object.values(a.t).forEach(t => { t.list = (t.list || []).map(x => nkey(x.n) === nkey(o) ? Object.assign({}, x, {n}) : x); }); arcPut(a);
  const M = syLoad(); M.r.push([Date.now(), o, n]); sySave(M);
  [S.emo, S.emt].forEach(E => { const a = nkey(o), b = nkey(n); if (E && E[a] && a !== b) { E[b] = E[a]; delete E[a]; } });
  save(); render(); return '';
}
// Start ganz am Ende, wenn alles andere bereitsteht
if (/^#urk=/.test(location.hash)) urkView(); else if (BOARD) initBoard(); else pwGate(bootApp);
