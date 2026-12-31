// ---------- Bereiche der Dartseite: Start, Spielen, Online, Turnier, Statistik ----------
const TAB = () => !SP().counter ? 'tour' : H.tab || (S.phase !== 'setup' ? 'tour' : 'home');
function toTab(t) { if (t === 'stats') { showStats(); return; } H.tab = t; OV = MD = null; render(); lobOpen(); scrollTo(0, 0); }
const ICO = {
  home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
  play: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
  online: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3.4 3 3.4 14 0 17M12 3.5c-3.4 3-3.4 14 0 17"/>',
  tour: '<path d="M8 4h8v6a4 4 0 0 1-8 0z"/><path d="M8 5.5H4.5A3.8 3.8 0 0 0 8.3 10M16 5.5h3.5A3.8 3.8 0 0 1 15.7 10M12 14v5M8.5 20h7"/>',
  stats: '<path d="M5 20v-8M12 20V4M19 20v-5"/>',
  screen: '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16.5V20"/>',
  set: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',
  phone: '<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>'
};
const ico = k => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const NAVI = [['home', 'Start'], ['play', 'Spielen'], ['online', 'Online'], ['tour', 'Turnier'], ['stats', 'Statistik']];
function drawNav() {
  const on = H.view === 'sport' && SP().counter; $('dnav').hidden = !on; if (!on) return;
  const n = onlineNow().length;
  $('dnav').innerHTML = NAVI.map(([k, t]) => `<button data-d="tab" data-tab="${k}"${TAB() === k ? ' aria-current="page"' : ''}>${ico(k)}<span>${t}</span>${k === 'online' && n ? `<i>${n}</i>` : ''}</button>`).join('');
}

// Spielstand als Zeilen: Startseite und Fernbedienung
function lvHTML(p, v) {
  return `<div class="lv">${p.map((n, i) => { const q = (v.p || [])[i] || {}; return `<div class="lvr${v.e === i ? ' win' : v.e == null && !v.b && v.c === i ? ' cur' : ''}">${fig(n)}<span>${nam(n)}</span>${v.f ? '' : `<small>${v.s ? esc(q.s || 0) + ' Sets · ' : ''}${esc(q.l || 0)} ${q.l === 1 ? 'Leg' : 'Legs'}</small>`}<b>${v.e === i ? 'Sieg' : esc(q.r == null ? '–' : q.r)}</b></div>`; }).join('')}</div>`;
}
// Scheibe mit Kameras. ad: zuletzt gemeldet, aw: wartet seit dieser Zeit, bis alle Darts draußen sind, ar: „Scheibe ist leer“ angetippt
const adOn = x => x.ad && Date.now() - x.ad < ALIVE;
const adOut = x => x.aw || x.v && x.v.x; // Darts müssen erst raus
const adTxt = x => !adOn(x) ? 'Eingabe von Hand' : adOut(x) ? 'Darts herausziehen' : 'Automatik an';
const adStuck = x => adOn(x) && x.aw && Date.now() - x.aw > 15000, adAsked = x => Date.now() - (x.ar || 0) < 8000;
const adState = x => !adOn(x) ? '' : !x.aw ? 'a' : !adStuck(x) ? 'w' : adAsked(x) ? 'm' : 's';
const adHint = (c, x) => !adStuck(x) ? '' : `<div class="adh"><p>Die Kameras warten, bis alle Darts draußen sind. Steckt kein Dart mehr?</p><button data-d="adr" data-c="${c}"${adAsked(x) ? ' disabled>Einen Moment …' : '>Scheibe ist leer'}</button></div>`;
function adDraw() { // Zustand der Kameras hat sich geändert
  drawModal(); if (OV || MD || H.view !== 'sport') return;
  if (TAB() === 'home') drawStart(); else if (TAB() === 'play') $('sbrd').innerHTML = bstrHTML();
}
const heroRows = (p, v) => `<table class="tafel">${p.map((n, i) => { const q = (v.p || [])[i] || {}; return `<tr class="${v.e === i ? 'win' : v.e == null && !v.b && v.c === i ? 'cur' : ''}"><th>${fig(n)}${nam(n)}</th>${v.f ? '' : `<td class="lg">${v.s ? esc(q.s || 0) + (q.s === 1 ? ' Set, ' : ' Sets, ') : ''}${esc(q.l || 0)} ${q.l === 1 ? 'Leg' : 'Legs'}</td>`}<td class="r">${v.e === i ? 'Sieg' : esc(q.r == null ? '–' : q.r)}</td></tr>`; }).join('')}</table>`;
function heroHTML() { // oben auf der Startseite: das laufende Spiel oder der nächste Schritt
  const B = Object.entries(SES), run = B.filter(([, x]) => alive(x) && (x.st === 'run' || x.run)), ok = B.filter(([, x]) => alive(x));
  const mb = (tab, n) => `<button data-d="tab" data-tab="${tab}">${n}</button>`, go = `<div class="smenu">${mb('play', 'Spiel starten')}${mb('online', 'Online spielen')}${mb('tour', S.phase === 'setup' ? 'Turnier planen' : 'Weiter zum Turnier')}${B.length ? '' : '<button class="kl" data-d="brd">Scheibe verbinden</button>'}</div>`;
  if (run.length) return run.map(([c, x]) => `<p class="wo"><b>${esc(x.name)}</b> ${x.v && x.v.b ? 'Ausbullen' : 'Spiel läuft'}${adOn(x) ? ', ' + adTxt(x) : ''}</p>${x.v ? heroRows(x.vp || [], x.v) : `<h2>${(x.rp && x.rp.length ? x.rp : x.mi ? x.mi.names || [x.mi.a, x.mi.b] : []).map(nam).join(' gegen ')}</h2>`}${adHint(c, x)}<div class="scta"><button class="red" data-d="rc" data-c="${c}">Fernbedienung</button>${run.length < 2 ? '<button data-d="tab" data-tab="play">Anderes Spiel starten</button>' : ''}</div>`).join('');
  if (ok.length) { const [c, x] = ok[0]; return `<h2>${esc(x.name)} ist frei</h2><p>${!adOn(x) ? 'Spieler wählen, dann erscheint das Spiel sofort auf dem Bildschirm.' : x.aw ? 'Erst alle Darts herausziehen, dann zählen die Kameras mit.' : 'Die Kameras zählen mit. Spieler wählen und werfen.'}</p>${adHint(c, x)}${go}`; }
  if (B.length) return `<h2>${esc(B[0][1].name)} ist aus</h2><p>Schalte den Pi oder das iPad an der Scheibe ein. Ohne Scheibe läuft das Spiel hier auf diesem Gerät.</p>${go}`;
  return go;
}
function drawStart() {
  const T = S.phase !== 'setup', a = arcAll(), G = Object.entries(a.g).sort((x, y) => y[1].ts - x[1].ts).slice(0, 6);
  const f = STF; STF = Object.assign({}, STF, {tr: 'all'}); const best = Object.values(arcStats(a).P).filter(x => x.avg).sort((x, y) => y.avg - x.avg).slice(0, 8); STF = f;
  const on = onlineNow().slice(0, 6), D = new Date().toDateString();
  if (!$('hin')) $('start').innerHTML = `<div class="shero"><div id="hin"></div><div class="hbrd board" aria-hidden="true">${boardSVG()}</div></div><div id="sdat"></div>`; // die Scheibe dreht sich weiter, nur der Text wird neu gezeichnet
  $('hin').innerHTML = heroHTML();
  const day = ts => { const d = new Date(ts); return d.toDateString() === D ? d.toLocaleTimeString('de-DE', {hour: '2-digit', minute: '2-digit'}) : d.toLocaleDateString('de-DE', {day: 'numeric', month: 'numeric'}); };
  const res = g => { const w = Math.max(...g.ls.map(Number)); return g.p.map((n, i) => `<span${+g.ls[i] === w ? ' class="w"' : ''}>${nam(n)} <b>${esc(g.ls[i] == null ? '–' : g.ls[i])}</b></span>`).join(''); };
  $('sdat').innerHTML = `<div class="sgrid"><section class="sp"><h2>Letzte Spiele</h2>${G.length ? `<table class="lt3">${G.map(([k, g]) => `<tr${(g.st && g.st.length) || g.fs ? ` class="go" data-ms="${esc('a:' + k)}" tabindex="0" role="button" aria-label="Statistik: ${g.p.map(nam).join(' gegen ')}"` : ''}><td class="d">${day(g.ts)}</td><td class="n">${res(g)}</td><td class="k">${esc(arcName(g))}</td></tr>`).join('')}</table>` : '<p class="leer">Hier stehen eure Ergebnisse, sobald das erste Spiel fertig ist.</p>'}</section>
      <section class="sp"><h2>Bester Schnitt</h2>${best.length ? `<table class="lt3">${best.map((x, i) => `<tr><td class="d">${i + 1}</td><td class="n">${fig(x.n)}${esc(x.n)}</td><td class="k">${x.sp} ${x.sp === 1 ? 'Spiel' : 'Spiele'}</td><td class="z">${x.avg.toFixed(1)}</td></tr>`).join('')}</table>` : '<p class="leer">Nach dem ersten Spiel steht hier, wer mit drei Darts am meisten wirft.</p>'}</section>
      <section class="sp"><h2>Online</h2>${on.length ? `<div class="olist">${on.map(oRow).join('')}</div>` : '<p class="leer">Gerade ist niemand online.</p>'}<button class="lnk" data-d="tab" data-tab="online">${PR ? 'Alle Online-Spieler' : 'Eigenes Profil anlegen'}</button></section></div>
    <div class="szeile"><p>${T ? `<b>${esc(S.name.trim() || 'Turnier')}</b> ${esc(peek(H.sport).split(': ').pop())}` : '<b>Turnier</b> Gruppen oder zufällige Gegner, danach KO-Runde'}</p><button data-d="tab" data-tab="tour">${T ? 'Weiter zum Turnier' : 'Turnier planen'}</button><button class="lnk" data-d="proxy" data-t="home">Andere Sportarten</button></div>`;
}
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches && e.target.matches('tr[data-ms]')) e.target.click(); });

// ---------- Spielen (Trainingsmodus): Spieler und Spielart wählen ----------
const bstrHTML = () => Object.entries(SES).map(([c, x]) => { const s = bstate(x), run = alive(x) && (x.st === 'run' || x.run); return `<div class="bstr ${s.c}">${dot(s.c)}<span><b>${esc(x.name)}</b> ${esc(alive(x) && !run ? adOn(x) && x.aw ? 'erst alle Darts herausziehen' : 'bereit' + (adOn(x) ? ', Automatik an' : '') : s.t)}</span>${run ? `<button data-d="rc" data-c="${c}">Fernbedienung</button>` : ''}</div>${adHint(c, x)}`; }).join('')
  || `<div class="bstr wait">${dot('wait')}<span>Ohne Scheibe öffnet sich das Spiel hier auf diesem Gerät.</span><button data-d="brd">Scheibe verbinden</button></div>`;
function drawSingle() {
  const f = S.sf, gm = f.gm || 'x01', x01 = gm === 'x01', tr = TRN.includes(gm) || gm === 'cam', BL = tr ? 0 : f.bot || 0, max = 99 - (BL ? 1 : 0), busy = busyNames();
  $('sbrd').innerHTML = bstrHTML();
  $('sh').innerHTML = `Offline-Spieler <b>${S.sel.length + (BL ? 1 : 0)}</b>`;
  $('spick').innerHTML = S.players.map((p, i) => {
    const on = S.sel.includes(i), bz = busy.has(p), dis = !on && (S.sel.length >= max || bz);
    return `<label class="spl${dis ? ' off' : ''}"><input type="checkbox" data-sp="${i}"${on ? ' checked' : ''}${dis ? ' disabled' : ''}>${fig(p)}<span>${esc(p)}${bz ? '<small>spielt gerade</small>' : ''}</span>${on ? `<i>${S.sel.indexOf(i) + 1}</i>` : ''}</label>`;
  }).join('') || '<p class="leer">Trag oben die Namen ein. Sie bleiben gespeichert.</p>';
  $('figb').hidden = !S.players.length;
  const seg = (k, t, vals, cur, lab) => `<div class="tseg"><span>${t}</span><div>${vals.map(v => `<button type="button" data-sf="${k}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${lab ? lab(v) : v}</button>`).join('')}</div></div>`;
  const gt = L => `<div class="tgm">${L.map(([k, n, t]) => `<button type="button" data-sf="gm" data-v="${k}" aria-pressed="${gm === k}"><b>${n}</b><small>${t}</small></button>`).join('')}</div>`, TD = TRN.includes(gm) && S.sel.length ? trData(arcAll()) : {};
  $('sfmt').innerHTML = gt([['x01', 'X01', '301, 501 oder 701 auf null'], ['atc', GMN.atc, 'Alle Zahlen der Reihe nach'], ['cricket', GMN.cricket, '15 bis 20 und Bull zumachen'], ['shanghai', GMN.shanghai, 'Jede Runde eine neue Zahl']])
    + `<h3 class="tgh">Üben <small>geht auch allein</small></h3>` + gt([['dbl', GMN.dbl, 'Doppel 1 bis 20 und Vollbull'], ['chk', GMN.chk, '10 Reste, je 3 Darts'], ['sco', GMN.sco, '30 Darts, möglichst viele Punkte'], ...(gm === 'cam' || Object.values(SES).some(x => alive(x) && adOn(x)) ? [['cam', GMN.cam, 'Zählen die Kameras richtig?']] : [])])
    + (tr ? `<p class="tinfo">${{dbl: 'Du startest mit 27 Punkten. Jedes getroffene Doppel zählt dazu. Triffst du in einer Runde keins, wird das Doppel einmal abgezogen.', chk: 'Die Reste werden von Runde zu Runde schwerer. Mach sie mit einem Doppel auf null.', sco: '10 Aufnahmen auf die Triple 20. Am Ende zählt die Summe.', cam: 'Die App nennt 12 Felder. Steck jeden Dart von Hand hinein und zieh sie nach 3 Darts heraus. Danach siehst du, was die Kameras falsch gesehen haben.'}[gm]}</p>` + S.sel.map(i => { const L = (TD[nkey(S.players[i])] || {})[gm]; return L ? `<p class="tinfo"><b>${esc(S.players[i])}</b>: Rekord ${trF[gm](Math.max(...L.map(p => p.v)))}, zuletzt ${L[L.length - 1].v}</p>` : ''; }).join('') : '')
    + (!x01 ? '' : fmtSegs(seg, f))
    + (tr && S.sel.length < 2 ? '' : seg('bo', 'Wer beginnt?', ['bull', 'seq', 'rnd'], f.bo || 'bull', v => ({bull: 'Ausbullen', seq: 'Spieler 1', rnd: 'Zufall'})[v]))
    + (tr ? '' : `<div class="crew"><h3>Luigis Crew</h3><p>${BL ? `<b>${FGF[FGCREW[BL - 1]][0]}</b>, Stufe ${BL}${x01 ? `, wirft im Schnitt etwa ${BOTAVG[BL]}` : ''}. ${FGSPR[BL - 1]}` : 'Keiner zum Spielen da? Tippe einen Dartbot an, dann wirft er mit. Von links nach rechts werden sie besser.'}</p><div>${FGCREW.map((k, i) => `<button type="button" data-sf="bot" data-v="${i + 1}" aria-pressed="${BL === i + 1}" aria-label="${FGF[k][0]}, Stufe ${i + 1}">${figSVG(k)}<span><i>${i + 1}</i> ${FGF[k][0]}</span></button>`).join('')}</div></div>`);
  const nn = S.sel.length + (BL ? 1 : 0), ok = (nn >= 2 || tr) && S.sel.length >= 1 && (gm !== 'cam' || nn === 1);
  $('sgo').disabled = !ok; $('shint').textContent = ok ? sfmt({...f, gm}) : BL ? `Wähle mindestens 1 Spieler gegen ${FGF[FGCREW[BL - 1]][0]}.` : gm === 'cam' ? 'Wähle genau 1 Spieler.' : tr ? 'Wähle mindestens 1 Spieler.' : 'Wähle mindestens 2 Spieler oder einen Dartbot.';
  const done = Object.entries(S.sgs).filter(([, g]) => g.done && g.ls).sort((a, b) => b[0] - a[0]);
  $('shist').innerHTML = done.map(([k, g]) => { const w = g.ls.indexOf(Math.max(...g.ls)); return `<div class="am"><span>${g.names.map((n, i) => (i === w ? '<b>' : '') + nam(n) + ' ' + g.ls[i] + (i === w ? '</b>' : '')).join(' · ')}</span><i>${g.on ? 'Online · ' : ''}${esc(sfmt(g))}</i>${singleStat(k) ? `<button data-ms="s:${esc(k)}">Statistik</button>` : ''}</div>`; }).join('') || '<p class="leer">Noch kein Spiel gespielt.</p>';
}
const fmtSegs = (seg, f) => seg('start', 'Punkte', [301, 501, 701], f.start) + seg('dout', 'Ausspielen', [1, 0], f.dout ? 1 : 0, v => v ? 'Double-Out' : 'Single-Out')
  + seg('sets', 'Sets <small>Best of …</small>', [1, 2, 3, 4, 5, 6, 7], f.sets || 1, v => v === 1 ? 'Ohne' : 2 * v - 1)
  + seg('legs', `Legs${f.sets > 1 ? ' pro Set' : ''} <small>Best of …</small>`, [1, 2, 3, 4, 5, 6, 7], f.legs, v => 2 * v - 1)
  + `<p class="tinfo">${f.sets > 1 ? `Wer zuerst ${f.legs} ${f.legs === 1 ? 'Leg' : 'Legs'} hat, gewinnt das Set. Wer zuerst ${f.sets} Sets hat, gewinnt das Spiel.` : `Wer zuerst ${f.legs} ${f.legs === 1 ? 'Leg' : 'Legs'} hat, gewinnt das Spiel.`}</p>`;
const sfVal = (k, v) => k === 'dout' ? v === '1' : k === 'gm' || k === 'bo' ? v : +v;
$('spick').onchange = e => { const i = +e.target.dataset.sp; S.sel = e.target.checked ? S.sel.concat(i) : S.sel.filter(x => x !== i); save(); render(); };
function setSf(k, v) { S.sf[k] = sfVal(k, v); save(); render(); }
// derselbe Dartbot noch einmal angetippt: wieder ohne
$('sfmt').onclick = e => { const b = e.target.closest('button[data-sf]'); if (!b) return; const {sf, v} = b.dataset; setSf(sf, sf === 'bot' && +v === S.sf.bot ? 0 : v); const n = $('sfmt').querySelector(`[data-sf="${sf}"][data-v="${v}"]`); if (n) n.focus({preventScroll: true}); };

function sadd() { // neuer Name: gleich mit ausgewählt
  $('sname').value.split(/[,;\n]/).map(s => s.trim()).filter(Boolean).forEach(n => {
    if (botNm(n)) return;
    let i = S.players.findIndex(p => p.toLowerCase() === n.toLowerCase()); if (i < 0 && S.players.length < 100) i = S.players.push(n) - 1;
    if (i >= 0 && !S.sel.includes(i) && !busyNames().has(S.players[i])) S.sel.push(i);
  });
  $('sname').value = ''; save(); render(); $('sname').focus();
}
$('sadd').onclick = sadd; $('sname').onkeydown = e => { if (e.key === 'Enter') sadd(); };
$('sgo').onclick = () => {
  const key = String(Date.now()), f = S.sf, gm = f.gm || 'x01', bl = TRN.includes(gm) || gm === 'cam' ? 0 : f.bot || 0, names = S.sel.map(i => S.players[i]).concat(bl ? ['Dartbot ' + bl] : []);
  S.sgs[key] = {names, start: f.start, dout: f.dout, legs: f.legs, sets: f.sets || 1, gm, done: false, ...(f.bo === 'seq' ? {first: 0} : f.bo === 'rnd' ? {first: Math.random() * names.length | 0} : {})};
  S.sel = []; save(); askStart('s', key); render();
};

// ---------- Fernbedienung: Spiel auf der Scheibe vom Handy aus steuern ----------
let RCM = 0; // 0 zu, 1 Single, 2 Double, 3 Triple
function rcHTML(c) {
  const x = SES[c]; if (!x) { OV = null; return ''; }
  const p = x.vp && x.vp.length && x.v ? x.vp : x.mi ? x.mi.names || [x.mi.a, x.mi.b] : x.rp || [], run = x.st === 'run' || x.run, v = x.v, L = x.last;
  const cmd = (a, val, t, cls) => `<button${cls ? ` class="${cls}"` : ''} data-d="cmd" data-c="${c}" data-a="${a}" data-v="${esc(val)}">${t}</button>`;
  let h = `<h3>${esc(x.name)}<span class="rca ${adOn(x) ? adOut(x) ? 'out' : 'on' : ''}">${adTxt(x)}</span></h3><div class="ovb rc">${adHint(c, x)}`;
  if (!alive(x) && x.seen) h += '<p class="cst off">Die Scheibe antwortet gerade nicht.</p>';
  if (run && !v) h += `<p class="rcw">${p.map(nam).join(' gegen ')}<br><small>Warte auf die Scheibe …</small></p>`;
  else if (run && v.b) { // o: Die Kameras messen beim Ausbullen selbst
    const o = v.o, r = o && o.r || [];
    h += `<p class="rcw">${o ? esc(o.t) : 'Ausbullen'}<br><small>${!o ? 'Jeder wirft einen Dart aufs Bull. Wer war näher dran?' : o.w >= 0 ? 'Falsch gemessen? Schnell antippen, wer beginnt.' : 'Die Kameras messen, wer näher am Bull ist. Antippen geht auch.'}</small></p><div class="rcb">${p.map((n, i) => cmd('bull', i, `${fig(n)}${nam(n)}${r[i] ? ` <small>${esc(r[i])}</small>` : ''}`, !o || o.w === i ? 'red' : '')).join('')}</div>${r.some(q => q) ? `<div class="rcb">${cmd('undo', '', 'Letzten Dart zurück')}</div>` : ''}`;
  } else if (run && v.e == null) {
    h += lvHTML(p, v) + `<p class="rcd">${[0, 1, 2].map(i => `<i class="${v.d && v.d[i] ? 'on' : ''}">${v.d && v.d[i] ? esc(v.d[i]) : i + 1}</i>`).join('')}</p><div class="rcb">${cmd('undo', '', v.z ? 'Ausbullen wiederholen' : 'Letzten Dart zurück')}<button data-d="rcm" data-v="${RCM ? 0 : 1}" aria-expanded="${!!RCM}">Dart eintippen</button></div>` + (RCM ? '' : rcHit(p, v.h));
    if (RCM) h += `<div class="rcs">${['Single', 'Double', 'Triple'].map((t, i) => `<button data-d="rcm" data-v="${i + 1}" aria-pressed="${RCM === i + 1}">${t}</button>`).join('')}</div><div class="rcp">${Array.from({length: 20}, (_, i) => cmd('dart', 'SDT'[RCM - 1] + (i + 1), i + 1)).join('')}${cmd('dart', 'SB', '25')}${cmd('dart', 'DB', 'Bull')}${cmd('dart', '0', 'Daneben')}</div>`;
  } else if (L) {
    const w = L.ls.map(Number), m = Math.max(...w);
    h += `<div class="lv">${L.p.map((n, i) => `<div class="lvr${w[i] === m ? ' win' : ''}">${fig(n)}<span>${nam(n)}</span><b>${esc(L.ls[i])}</b></div>`).join('')}</div><div class="rcb">${L.id[0] === 's' && S.sgs[L.id.slice(2)] && !S.sgs[L.id.slice(2)].on ? `<button class="red" data-d="again" data-c="${c}">Revanche</button>` : ''}${L.id[0] === 's' ? `<button data-ms="${esc(L.id)}">Statistik</button>` : ''}<button data-d="tab" data-tab="play">Neues Spiel</button></div>`;
  } else h += '<p class="rcw">Die Scheibe ist frei.</p><div class="rcb"><button class="red" data-d="tab" data-tab="play">Spiel starten</button></div>';
  return h + `<div class="ovbtn">${run ? `<button class="weg" data-d="rcq" data-c="${c}">Spiel abbrechen</button>` : ''}<button data-d="ovclose">Schließen</button></div></div>`;
}
function rcHit(p, h) { // Wo sind die Darts gelandet? Hilft beim Prüfen, wenn die Kameras ein Feld falsch erkannt haben
  if (!Array.isArray(h) || !brOk(h[1]) || p[h[0]] == null) return ''; const D = brRead(h[1])[0].filter(d => d.x != null); if (!D.length) return '';
  return `<div class="rch">${brSVG({p: D.map(d => ({x: d.x, y: d.y, r: 8}))})}<p><b>${nam(p[h[0]])}</b>So haben die Kameras die Darts gesehen.</p></div>`;
}
const rcSend = (c, a, v) => { const x = SES[c], id = x && ((x.mi && x.mi.id) || x.run || x.v && x.vid); if (id) rpost(c, {t: 'cmd', id, a, v: v || ''}); };

// ---------- Scheibe verbinden ----------
function brdHTML() {
  return `<h3>Scheibe verbinden</h3><div class="ovb"><b class="osec">Feste Scheibe</b><p class="osmall">Bildschirm am Raspberry Pi oder ein iPad, das immer an der Scheibe hängt. Der Code beginnt mit 0 und steht dort auf dem Bildschirm.</p>
    <div class="fixr"><input id="fixc" type="text" inputmode="numeric" maxlength="4" placeholder="0000" aria-label="Code der festen Scheibe"><button class="red" data-d="fixadd">Verbinden</button></div>
    <div class="ovbtn"><button data-d="fixself">Dieses Gerät als feste Scheibe benutzen</button></div>
    <b class="osec">iPad nur für heute</b><div class="ovbtn"><button data-d="qrnew">QR-Code zeigen</button></div><div class="ovbtn"><button data-d="ovclose">Schließen</button></div></div>`;
}
async function freeFixed() { // unbenutzten festen Code suchen; null = kein Internet
  for (let i = 0; i < 12; i++) { const c = '0' + String(1 + crypto.getRandomValues(new Uint32Array(1))[0] % 999).padStart(3, '0');
    try { const r = await fetch(FB + c + '.json?shallow=true'); if (!r.ok) return null; if (!(await r.json())) return c; } catch (e) { return null; } }
  return null;
}
const startURL = c => location.href.split('#')[0].split('?')[0] + '#start=' + c;
function idleHTML() { // feste Scheibe wartet auf ein Spiel
  const ad = BR.ad && Date.now() - BR.adt < ALIVE, L = boardHist()[0], w = ad && BR.ad.ok && BR.ad.w ? BR.ad.w + (Date.now() - BR.adt) / 1000 : 0; // w: wartet so lange schon auf das Herausziehen
  return `<div class="idle"><div class="idb">${badge()}</div><div class="idt"><p class="idn wm">${brandHTML}</p><p class="idk">Scheibe ${BR.code}${ad ? `<span class="${BR.ad.ok && !w ? 'on' : ''}">${!BR.ad.ok ? 'Automatik startet …' : w ? 'Erst alle Darts herausziehen' : 'Automatik an'}</span>` : ''}</p>${w > 15 ? KIOSK ? '<p class="idz">Kein Dart mehr drin? Am Handy „Scheibe ist leer“ antippen.</p>' : '<p class="idz"><button data-adf="1">Scheibe ist leer</button> Nur antippen, wenn kein Dart mehr steckt.</p>' : ''}<h1>Bereit</h1>
    <div class="idq">${qrSVG(startURL(BR.code))}<p><b>Mit dem Handy starten</b>Code mit der Kamera scannen, Spieler wählen und losspielen.</p></div>
    ${L ? `<p class="idz">Letztes Spiel: ${L.p.map((n, i) => nam(n) + ' <b>' + esc(L.ls[i]) + '</b>').join(' : ')}</p>` : ''}</div></div>`;
}
function bootApp() { // Start: normal oder über den QR-Code einer festen Scheibe (#start=0123)
  const m = /^#start(?:=(0\d{3}))?/i.exec(location.hash);
  if (!m) { render(); return; }
  const l = document.querySelector('link[rel=manifest]'); if (l) l.href = 'manifest-handy.webmanifest'; // als App gespeichert: startet mit der Spielauswahl statt als Scheibe
  openSport('dart'); if (m[1] && m[1] !== LOB) addFixed(m[1]);
  toTab(S.phase === 'groups' || S.phase === 'ko' ? 'tour' : 'play');
}
function appClick(a, b) { // Knöpfe der neuen Bereiche; true = erledigt
  const c = b.dataset.c;
  if (a === 'tab') toTab(b.dataset.tab);
  else if (a === 'rc') { RCM = 0; MD = null; OV = {k: 'rc', c}; drawModal(); }
  else if (a === 'rcm') { RCM = +b.dataset.v; drawModal(); }
  else if (a === 'cmd') { rcSend(c, b.dataset.a, b.dataset.v); if (b.dataset.a === 'dart' && RCM > 1) RCM = 1; if (b.dataset.a === 'dart') drawModal(); }
  else if (a === 'adr') { const x = SES[c]; if (x) { x.ar = Date.now(); rput(c, 'adr', {t: 'adr'}); adDraw(); setTimeout(adDraw, 8100); } } // Kameras: Bild von jetzt gilt als leere Scheibe
  else if (a === 'rcq') { const x = SES[c]; if (!x || !confirm('Das Spiel auf der Scheibe abbrechen? Die Würfe gehen verloren.')) return true; rcSend(c, 'quit'); x.last = null; if (x.mi && x.mi.isG === 's') { x.st = 'idle'; x.mi = null; saveSes(); } x.run = ''; x.v = null; OV = null; render(); }
  else if (a === 'again') { const x = SES[c], g = x && x.last && S.sgs[x.last.id.slice(2)]; if (!g) return true; const key = String(Date.now()), n = {...g, done: false}; ['ls', 'st', 'fs'].forEach(k => delete n[k]); if (Number.isInteger(n.first)) n.first = (n.first + 1) % n.names.length; S.sgs[key] = n; save(); x.run = ''; if (sendStart(c, matchInfo('s', key))) { OV = {k: 'rc', c}; drawModal(); } }
  else if (a === 'brd') { OV = {k: 'brd'}; drawModal(); }
  else if (a === 'figs') { OV = {k: 'figs'}; drawModal(); render(); }
  else if (a === 'fig') { OV = {k: 'figs', n: S.players[+b.dataset.i]}; drawModal(); }
  else if (a === 'figset') { figPick(OV.n, b.dataset.v); OV = {k: 'figs'}; drawModal(); render(); }
  else if (a === 'fixadd') { const v = $('fixc').value.trim(); if (!/^0\d{3}$/.test(v) || v === LOB) { alert('Der Code einer festen Scheibe hat 4 Ziffern und beginnt mit 0.'); return true; } addFixed(v); OV = null; render(); }
  else if (a === 'fixself') { freeFixed().then(v => { if (!v) { alert('Gerade keine Internetverbindung. Bitte später noch einmal versuchen.'); return; } location.hash = '#board=' + v; location.reload(); }); }
  else return onlineClick(a, b);
  return true;
}
