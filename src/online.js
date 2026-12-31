// ---------- Online-Spieler: Profile mit Figur, Herausfordern, Spiel zwischen zwei Orten ----------
// Alles läuft über die vorhandene Datenbank. Unter dem festen Code 0000 liegen Profile (p-<id>), Einladungen (i-<id>) und Antworten (a-<id>).
// Ein Online-Spiel bekommt einen eigenen Code; dort legt jedes Gerät seinen letzten Spielstand ab (s0, s1) und sein Lebenszeichen (h0, h1).
const LOB = '0000', PRK = 'cvjm-prof';
const EMO = {'🦊': 'fuchs', '🐻': 'baer', '🐼': 'panda', '🦁': 'loewe', '🐯': 'loewe', '🐸': 'frosch', '🦉': 'eule', '🦈': 'hai', '👑': 'king', '🤠': 'cowboy', '🥷': 'ninja', '🧙': 'zauber', '🤖': 'robo', '👽': 'alien'}; // früher hatten Profile ein Emoji
const PCOL = ['#1767ec', '#cf1f2c', '#0b8646', '#7a35e0', '#c2540a', '#07838c', '#cf2384', '#94690c'];
const onFig = (e, n) => figOk(e) ? e : figOk(EMO[e]) ? EMO[e] : figStd(n, []);
let PR = null; try { PR = JSON.parse(localStorage.getItem(PRK)); if (!PR || !PR.id || !PR.n) PR = null; else PR.e = onFig(PR.e, PR.n); } catch (e) {}
let ON = {}, LES = null, PD = null, INV = null, NFM = null;
const prSave = () => { try { if (PR) localStorage.setItem(PRK, JSON.stringify(PR)); else localStorage.removeItem(PRK); } catch (e) {} };
const onlineNow = () => Object.values(ON).filter(o => Date.now() - o.at < ALIVE && (!PR || o.id !== PR.id)).sort((a, b) => a.n.localeCompare(b.n));
const num = v => Math.max(0, Math.min(1e7, +v || 0));
const prAvg = o => o.d ? o.t / o.d * 3 : 0;
function lobOpen() { // Liste mitlesen: auf der Start- und Online-Seite, mit eigenem Profil überall (für Einladungen)
  if (BOARD || LES || H.view !== 'sport' || !SP().counter || (!PR && TAB() !== 'online' && TAB() !== 'home')) return;
  LES = rlisten(LOB, onLob); lobBeat();
}
function lobBeat() {
  if (!PR || !LES || document.visibilityState === 'hidden') return;
  rput(LOB, 'p-' + PR.id, {t: 'prof', n: PR.n, e: PR.e, c: PR.c, g: PR.g || 0, w: PR.w || 0, pt: PR.t || 0, d: PR.d || 0, b: NETR || INV && INV.st === 'yes' ? 1 : 0});
}
setInterval(() => { if (BOARD) return; lobBeat(); if (H.view === 'sport' && SP().counter) lobDraw(); }, 25000);
document.addEventListener('visibilitychange', () => { if (!BOARD && document.visibilityState === 'visible') lobBeat(); });
let LDT = 0;
function lobDraw() { clearTimeout(LDT); LDT = setTimeout(() => { if (H.view !== 'sport' || !SP().counter) return; drawNav(); if (OV || MD || document.activeElement && document.activeElement.tagName === 'INPUT') return; if (TAB() === 'home') drawStart(); else if (TAB() === 'online') drawOnline(); }, 200); }
function onLob(m) {
  const k = m._k, id = k.slice(2);
  if (k.startsWith('p-') && m.t === 'prof') {
    const n = String(m.n || '').trim().slice(0, 16); if (!n || !/^[a-z0-9]{6,16}$/.test(id) || m._age > 60 * 864e5) return;
    ON[id] = {id, n, e: onFig(m.e, n), c: PCOL.includes(m.c) ? m.c : PCOL[0], g: num(m.g), w: num(m.w), t: num(m.pt), d: num(m.d), b: !!m.b, at: Date.now() - Math.max(0, m._age)}; lobDraw(); return;
  }
  if (!PR || id !== PR.id || H.view !== 'sport' || !SP().counter) return;
  if (k.startsWith('i-') && m.t === 'inv') { // jemand fordert mich heraus
    if (m.x) { if (INV && INV.in && INV.id === m.id) { INV = null; if (OV && OV.k === 'inv') OV = null; drawModal(); } return; }
    if (m._age > 75000 || !/^[1-9]\d{3}$/.test(m.room) || document.getElementById('netw')) return;
    if (INV && !INV.in && INV.st === 'wait') return;
    INV = {in: 1, st: 'ask', id: String(m.id), by: String(m.by), n: String(m.n || '?').slice(0, 16), e: onFig(m.e, String(m.n || '?').slice(0, 16)), room: m.room, start: [301, 501, 701].includes(m.start) ? m.start : 501, legs: Math.min(7, Math.max(1, m.legs | 0)), sets: Math.min(7, Math.max(1, m.sets | 0)), dout: !!m.dout, first: m.first ? 1 : 0};
    MD = null; OV = {k: 'inv'}; drawModal(); return;
  }
  if (k.startsWith('a-') && m.t === 'ans' && INV && !INV.in && INV.id === m.id) { INV.st = m.ok ? 'yes' : 'no'; clearTimeout(INV.to); rput(LOB, 'a-' + PR.id, null); OV = {k: 'inv'}; drawModal(); lobBeat(); }
}
const ava = (o, cls) => `<span class="ava ${cls || ''}" style="--pc:${o.c || PCOL[0]}">${figSVG(o.e)}</span>`;
function oRow(o) {
  const on = Date.now() - o.at < ALIVE, d = new Date(o.at), av = prAvg(o);
  return `<div class="orow${on ? ' on' : ''}">${ava(o)}<span><b>${esc(o.n)}</b><small>${on ? o.b ? 'spielt gerade' : 'online' : 'zuletzt ' + d.toLocaleDateString('de-DE', {day: 'numeric', month: 'short'})}${o.g ? ` · ${o.w} von ${o.g} gewonnen` : ''}${av ? ` · Ø ${av.toFixed(1)}` : ''}</small></span>${on && !o.b ? `<button class="red" data-d="chal" data-id="${o.id}">Herausfordern</button>` : ''}</div>`;
}
function drawOnline() {
  const all = Object.values(ON).filter(o => !PR || o.id !== PR.id).sort((a, b) => (Date.now() - b.at < ALIVE) - (Date.now() - a.at < ALIVE) || b.at - a.at), n = onlineNow().length;
  const open = Object.entries(S.sgs).filter(([k, g]) => g.net && !g.done && !g.quit && Date.now() - k < 3 * 3600e3).pop();
  $('online').innerHTML = (open ? `<button class="sban" data-d="netgo" data-key="${open[0]}">${ico('online')}<span><b>${open[1].names.map(esc).join(' gegen ')}</b><small>Dieses Online-Spiel ist noch nicht fertig.</small></span><em>Weiterspielen</em></button>` : '')
    + `<div class="onl"><div class="sp"><h2>Mein Profil</h2>${PR ? `<div class="me">${ava(PR, 'xl')}<b>${esc(PR.n)}</b><button data-d="prof">Bearbeiten</button></div><dl class="mes"><div><dt>Spiele</dt><dd>${PR.g || 0}</dd></div><div><dt>Siege</dt><dd>${PR.w || 0}</dd></div><div><dt>Schnitt</dt><dd>${prAvg(PR) ? prAvg(PR).toFixed(1) : '–'}</dd></div></dl>` : '<p class="leer">Mit einem Profil sehen dich andere und können dich herausfordern. Du brauchst nur einen Spitznamen und eine Figur.</p><button class="red" data-d="prof">Profil anlegen</button>'}</div>
      <div class="sp"><h2>Online-Spieler <b>${n}</b></h2>${all.length ? `<div class="olist">${all.slice(0, 60).map(o => oRow(o)).join('')}</div>` : '<p class="leer">Noch hat niemand ein Profil. Leg deins an und schick den anderen die Adresse dieser Seite.</p>'}</div>
      <div class="sp"><h2>So läuft es</h2><ol class="how"><li><b>Herausfordern</b>Der andere muss die Seite gerade offen haben.</li><li><b>Jeder wirft an seiner Scheibe</b>Mit automatischer Erkennung oder von Hand eingetippt.</li><li><b>Beide sehen denselben Stand</b>Eintragen kann immer nur, wer dran ist.</li></ol></div></div>`;
}
function profHTML() {
  const d = PD;
  return `<h3>${PR ? 'Profil bearbeiten' : 'Profil anlegen'}</h3><div class="ovb prof"><div class="me">${ava(d, 'xl')}<label>Spitzname<input id="prn" type="text" maxlength="16" value="${esc(d.n)}" placeholder="z. B. Triple-Tom" autocomplete="off"></label></div>
    <b class="osec">Figur</b>${figGrid(d.e, 'emo')}
    <b class="osec">Farbe vom Rahmen</b><div class="cols">${PCOL.map((c, i) => `<button data-d="pcol" data-v="${c}" style="background:${c}" aria-pressed="${c === d.c}" aria-label="Farbe ${i + 1}"></button>`).join('')}</div>
    <p class="osmall">Bitte nur einen Spitznamen, nicht den vollen Namen. Die Liste kann jeder lesen, der die Seite kennt.</p>
    <div class="ovbtn"><button class="red" data-d="profok">Speichern</button><button data-d="ovclose">Abbrechen</button>${PR ? '<button class="weg" data-d="profx">Profil löschen</button>' : ''}</div></div>`;
}
document.addEventListener('input', e => { if (e.target.id === 'prn' && PD) PD.n = e.target.value; });
function whereBtns(d) { // wo wird gespielt: freie Scheiben oder dieses Gerät
  const f = Object.entries(SES).filter(([, x]) => alive(x) && x.st !== 'run' && !x.run);
  return `<div class="rcb">${f.map(([c, x]) => `<button class="red" data-d="${d}" data-c="${c}">Auf ${esc(x.name)} spielen</button>`).join('')}<button${f.length ? '' : ' class="red"'} data-d="${d}" data-c="">Auf diesem Gerät spielen</button></div>`;
}
function invHTML() {
  const I = INV; if (!I) { OV = null; return ''; }
  const who = `<div class="me">${ava({e: I.e, c: (ON[I.in ? I.by : I.tid] || {}).c}, 'xl')}<b>${esc(I.n)}</b></div>`, f = `<p class="rcw"><small>${esc(sfmt(I))}</small></p>`;
  if (I.st === 'new') { const seg = (k, t, vals, cur, lab) => `<div class="tseg"><span>${t}</span><div>${vals.map(v => `<button type="button" data-d="nf" data-k="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${lab ? lab(v) : v}</button>`).join('')}</div></div>`;
    return `<h3>Herausfordern</h3><div class="ovb inv">${who}<div class="tr">${fmtSegs(seg, I)}</div><div class="ovbtn"><button class="red" data-d="invgo">Einladung schicken</button><button data-d="invx">Abbrechen</button></div></div>`; }
  if (I.st === 'wait') return `<h3>Einladung verschickt</h3><div class="ovb inv">${who}${f}<p class="rcw">Warte auf eine Antwort …</p><div class="ovbtn"><button data-d="invx">Zurückziehen</button></div></div>`;
  if (I.st === 'no') return `<h3>Kein Spiel</h3><div class="ovb inv">${who}<p class="rcw">${I.late ? 'Keine Antwort bekommen.' : 'Hat gerade keine Zeit.'}</p><div class="ovbtn"><button data-d="invx">Schließen</button></div></div>`;
  if (I.st === 'yes') return `<h3>Los geht’s</h3><div class="ovb inv">${who}${f}<p class="rcw">Ist dabei. Wo willst du spielen?</p>${whereBtns('invrun')}</div>`;
  return `<h3>Du wirst herausgefordert</h3><div class="ovb inv">${who}${f}${whereBtns('invyes')}<div class="ovbtn"><button data-d="invno">Ablehnen</button></div></div>`;
}
async function freeRoom() { // freien Code für das Spiel suchen; alte Online-Spiele wiederverwenden, alles andere in Ruhe lassen
  for (let i = 0; i < 12; i++) { const c = rcode(CODELEN); if (SES[c] || c === S.bk || c === syCode()) continue;
    try { const r = await fetch(FB + c + '.json'); if (!r.ok) return null; const d = await r.json(); if (!d) return c;
      if (d.go && Object.values(d).every(m => Date.now() - (+m.ts || 0) > 6 * 3600e3)) { await rclear(c); return c; } } catch (e) { return null; } }
  return null;
}
async function invSend() {
  const I = INV; I.st = 'wait'; drawModal(); const room = await freeRoom(); if (INV !== I) return;
  if (!room) { INV = null; OV = null; drawModal(); alert('Gerade keine Internetverbindung. Bitte später noch einmal versuchen.'); return; }
  Object.assign(I, {room, id: Math.random().toString(36).slice(2, 12), first: Math.random() < .5 ? 0 : 1});
  rput(room, 'go', {t: 'go'});
  rput(LOB, 'i-' + I.tid, {t: 'inv', id: I.id, by: PR.id, n: PR.n, e: PR.e, room, start: I.start, legs: I.legs, sets: I.sets || 1, dout: I.dout ? 1 : 0, first: I.first});
  I.to = setTimeout(() => { if (INV === I && I.st === 'wait') { I.st = 'no'; I.late = 1; rput(LOB, 'i-' + I.tid, {t: 'inv', id: I.id, x: 1}); drawModal(); } }, 60000);
}
function invStart(code) { // beide Geräte legen dasselbe Spiel an: Herausforderer ist Spieler 1
  const I = INV, me = I.in ? 1 : 0, A = {n: PR.n, e: PR.e}, B = {n: I.n, e: I.e}, P = I.in ? [B, A] : [A, B]; if (nkey(P[0].n) === nkey(P[1].n)) P[1].n += ' 2';
  const key = String(Date.now()); S.sgs[key] = {names: P.map(p => p.n), emo: P.map(p => p.e), start: I.start, dout: I.dout, legs: I.legs, sets: I.sets || 1, gm: 'x01', first: I.first, net: {room: I.room, me}, on: 1, done: false};
  INV = null; OV = null; save(); netGo(key, code);
}
function netGo(key, code) {
  const mi = matchInfo('s', key); if (!mi) return;
  if (code && SES[code]) { if (sendStart(code, mi)) { OV = {k: 'rc', c: code}; drawModal(); } return; }
  closeNet(); const w = document.createElement('div'); w.id = 'netw'; w.innerHTML = '<iframe title="Online-Spiel" allow="fullscreen"></iframe>'; document.body.appendChild(w);
  const f = w.firstChild; f.srcdoc = dcDoc(mi.cfg, mi.names.join(' gegen ')); DCW.push({win: f.contentWindow, id: mi.id, isG: 's', key, p: mi.names, done: false, net: mi.cfg.net});
  netOpen(mi.cfg.net, m => { try { f.contentWindow.postMessage(m, '*'); } catch (e) {} }); drawModal(); render(); lobBeat();
}
function closeNet(bye) { // Spielfenster schließen
  const w = document.getElementById('netw'), x = DCW.find(d => d.net); if (x && bye && S.sgs[x.key] && !x.done) { S.sgs[x.key].quit = 1; save(); }
  DCW = DCW.filter(d => !d.net); if (w) w.remove(); netClose(bye && x && !x.done); lobBeat();
}
function netStat(me, d) { // eigene Online-Bilanz
  if (!PR || !d.ls) return; const q = (d.st || [])[me] || {}; PR.g = (PR.g || 0) + 1; if (d.ls[me] > d.ls[1 - me]) PR.w = (PR.w || 0) + 1; PR.t = (PR.t || 0) + num(q.t); PR.d = (PR.d || 0) + num(q.d); prSave(); lobBeat();
}
// Leitung zwischen Dartcounter und Datenbank, im Browser und auf der Scheibe gleich
let NETR = null;
function netOpen(net, post) {
  netClose(); if (!net || !/^[1-9]\d{3}$/.test(net.room)) return;
  const n = NETR = {room: net.room, me: net.me ? 1 : 0, post, seen: 0, bye: false, last: {}, out: null, busy: false};
  n.es = rlisten(n.room, m => {
    if (NETR !== n) return; const k = m._k, op = 1 - n.me;
    if ((k === 'h' + op || k === 's' + op) && Date.now() - m._age > n.seen) { const was = n.on; n.seen = Date.now() - Math.max(0, m._age); if (!was) netShow(); }
    if (k === 's0' || k === 's1') { const d = {dc: 'net', q: m.q, by: +k[1], s: m.s}; n.last[k] = d; post(d); }
    else if (k === 'bye' && m.me === op) { n.bye = true; netShow(); }
  }, () => netShow());
  const beat = () => { rput(n.room, 'h' + n.me, {t: 'h'}); netShow(); }; n.t = setInterval(beat, 15000); beat();
}
function netShow() { const n = NETR; if (!n) return; n.on = !n.bye && Date.now() - n.seen < 45000; n.post({dc: 'net', on: n.on, bye: n.bye}); }
function netMsg(d) { // Meldung aus dem Dartcounter
  const n = NETR; if (!n) return;
  if (d.hi) { Object.values(n.last).forEach(n.post); netShow(); return; }
  n.out = stamp({t: 'st', q: d.q, by: n.me, s: String(d.s).slice(0, 20000)}); netFlush();
}
async function netFlush() { // letzten Stand senden und bei Ausfall wiederholen
  const n = NETR; if (!n || n.busy || !n.out) return; n.busy = true; const o = n.out; let ok = false;
  try { ok = (await fetch(FB + n.room + '/s' + n.me + '.json', {method: 'PUT', body: o})).ok; } catch (e) {}
  n.busy = false; if (ok && n.out === o) n.out = null; if (n.out) setTimeout(netFlush, ok ? 0 : 2500);
}
function netClose(bye) { const n = NETR; if (!n) return; NETR = null; clearInterval(n.t); if (n.es) n.es.close(); if (bye) rput(n.room, 'bye', {t: 'bye', me: n.me}); }
function onlineClick(a, b) {
  const v = b.dataset.v;
  if (a === 'prof') { PD = PR ? {n: PR.n, e: PR.e, c: PR.c} : {n: '', e: FGPL[Math.random() * FGPL.length | 0], c: PCOL[Math.random() * PCOL.length | 0]}; OV = {k: 'prof'}; drawModal(); }
  else if (a === 'emo' || a === 'pcol') { PD[a === 'emo' ? 'e' : 'c'] = v; if (document.activeElement) document.activeElement.blur(); drawModal(); }
  else if (a === 'profok') { const n = (PD.n || '').trim().replace(/\s+/g, ' ').slice(0, 16); if (n.length < 2) { alert('Bitte einen Spitznamen mit mindestens 2 Zeichen eingeben.'); return true; } if (/^Dartbot \d+$/i.test(n)) { alert('Dieser Name ist für den Dartbot reserviert.'); return true; }
    PR = Object.assign(PR || {id: Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join(''), g: 0, w: 0, t: 0, d: 0}, {n, e: PD.e, c: PD.c}); prSave(); OV = null; lobOpen(); lobBeat(); render(); }
  else if (a === 'profx') { if (!confirm('Dein Online-Profil löschen? Deine Online-Bilanz geht dabei verloren.')) return true; rput(LOB, 'p-' + PR.id, null); delete ON[PR.id]; PR = null; prSave(); OV = null; render(); }
  else if (a === 'chal') { if (!PR) { alert('Leg zuerst dein eigenes Profil an, damit der andere sieht, wer ihn herausfordert.'); onlineClick('prof', b); return true; } const o = ON[b.dataset.id], f = S.sf; if (!o) return true; INV = {st: 'new', tid: o.id, n: o.n, e: o.e, start: f.start, legs: f.legs, sets: f.sets || 1, dout: f.dout}; OV = {k: 'inv'}; drawModal(); }
  else if (a === 'nf') { INV[b.dataset.k] = sfVal(b.dataset.k, v); drawModal(); }
  else if (a === 'invgo') invSend();
  else if (a === 'invx') { const I = INV; INV = null; OV = null; if (I && I.st === 'wait' && I.id) { clearTimeout(I.to); rput(LOB, 'i-' + I.tid, {t: 'inv', id: I.id, x: 1}); } drawModal(); }
  else if (a === 'invno') { const I = INV; INV = null; OV = null; rput(LOB, 'a-' + I.by, {t: 'ans', id: I.id, ok: 0}); rput(LOB, 'i-' + PR.id, null); drawModal(); }
  else if (a === 'invyes') { rput(LOB, 'a-' + INV.by, {t: 'ans', id: INV.id, ok: 1}); rput(LOB, 'i-' + PR.id, null); invStart(b.dataset.c); }
  else if (a === 'invrun') invStart(b.dataset.c);
  else if (a === 'netgo') netGo(b.dataset.key, '');
  else return false;
  return true;
}
