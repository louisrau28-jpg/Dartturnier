// Urkunde zeichnen und anzeigen: gemeinsam für die Turnierseite und die offene Seite urkunde.html
function boardSVG() {
  const N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], R = Math.PI / 180;
  const pt = (r, a) => [(r * Math.sin(a * R)).toFixed(2), (-r * Math.cos(a * R)).toFixed(2)];
  const seg = (r1, r2, a1, a2, f) => { const [x1, y1] = pt(r2, a1), [x2, y2] = pt(r2, a2), [x3, y3] = pt(r1, a2), [x4, y4] = pt(r1, a1);
    return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${f}"/>`; };
  let g = '<circle r="125" fill="#111"/>';
  N.forEach((n, i) => {
    const a1 = i * 18 - 9, a2 = a1 + 18, dark = i % 2 === 0, single = dark ? '#1b1b1b' : '#f1e4c3', ring = dark ? '#d3202a' : '#1f8a4c';
    g += seg(16, 99, a1, a2, single) + seg(99, 107, a1, a2, ring) + seg(57, 65, a1, a2, ring);
    const [tx, ty] = pt(116, i * 18);
    g += `<text x="${tx}" y="${ty}" transform="rotate(${i * 18} ${tx} ${ty})" text-anchor="middle" dominant-baseline="central" font-size="13" font-weight="700" fill="#e9e9e9" font-family="Arial,sans-serif">${n}</text>`;
  });
  for (let i = 0; i < 20; i++) { const [x1, y1] = pt(16, i * 18 - 9), [x2, y2] = pt(107, i * 18 - 9); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c9c9c9" stroke-width=".6"/>`; }
  [16, 57, 65, 99, 107].forEach(r => { g += `<circle r="${r}" fill="none" stroke="#c9c9c9" stroke-width=".7"/>`; });
  g += '<circle r="16" fill="#1f8a4c" stroke="#c9c9c9" stroke-width=".7"/><circle r="6.5" fill="#d3202a" stroke="#c9c9c9" stroke-width=".7"/>';
  return `<svg viewBox="-128 -128 256 256" class="spin"><defs><radialGradient id="shine" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><g class="rot">${g}</g><circle r="125" fill="url(#shine)"/><circle r="126" fill="none" stroke="#2a2a2a" stroke-width="3"/></svg>`;
}
const LOGO_DEF = /*@dataurl assets/cvjm-logo.png*/;
function loadImg(src) { return new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; }); }
const b64u = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = t => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, '+').replace(/_/g, '/')))));
async function urkunde(u, own) {
  const W = 1754, H = 1240, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  try { await document.fonts.load('800 60px "Barlow Condensed"'); await document.fonts.load('600 40px "Source Sans Pro"'); await document.fonts.load('italic 400 40px "Source Sans Pro"'); } catch (e) {}
  const x = u, top3 = x.pl <= 3, med = {1: ['#b8901c', '#f6dd7a', '#8a6a10'], 2: ['#7d8994', '#eef2f5', '#5c6670'], 3: ['#8f5424', '#e8b07a', '#6b3c16']}[x.pl] || ['#1b1a17', '#4a4741', '#000']; // 1 Gold, 2 Silber, 3 Bronze, sonst Schwarz
  const metal = (x0, y0, x1, y1) => { const r = g.createLinearGradient(x0, y0, x1, y1); r.addColorStop(0, med[0]); r.addColorStop(.45, med[1]); r.addColorStop(1, med[0]); return r; };
  const CX = W / 2, txt = (t, y, font, col, ls) => { g.font = font; g.fillStyle = col; if (ls) { try { g.letterSpacing = ls; } catch (e) {} } g.fillText(t, CX, y); try { g.letterSpacing = '0px'; } catch (e) {} };
  // Papier
  let bg = g.createRadialGradient(CX, H / 2, 100, CX, H / 2, W * .75); bg.addColorStop(0, '#fffdf7'); bg.addColorStop(1, '#efe4c9'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Dartscheibe ganz leicht über den ganzen Hintergrund
  const sv = boardSVG().replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1600" ');
  const bi = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv));
  if (bi) { const D = 1580; g.save(); g.globalAlpha = .055; g.drawImage(bi, CX - D / 2, H / 2 + 20 - D / 2, D, D); g.restore(); }
  bg = g.createRadialGradient(CX, 560, 80, CX, 560, 640); bg.addColorStop(0, 'rgba(255,253,247,.78)'); bg.addColorStop(1, 'rgba(255,253,247,0)'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // Rahmen
  g.lineWidth = 22; g.strokeStyle = metal(0, 0, W, H); g.strokeRect(38, 38, W - 76, H - 76);
  g.lineWidth = 2.5; g.strokeStyle = '#1b1a17'; g.strokeRect(66, 66, W - 132, H - 132);
  g.lineWidth = 1; g.strokeStyle = 'rgba(27,26,23,.45)'; g.strokeRect(76, 76, W - 152, H - 152);
  [[66, 66], [W - 66, 66], [66, H - 66], [W - 66, H - 66]].forEach(([a, b]) => { g.save(); g.translate(a, b); g.rotate(Math.PI / 4); g.fillStyle = metal(-18, -18, 18, 18); g.fillRect(-16, -16, 32, 32); g.strokeStyle = '#1b1a17'; g.lineWidth = 2; g.strokeRect(-16, -16, 32, 32); g.restore(); });
  // Kopf
  let lg0 = null; if (own !== false) try { lg0 = localStorage.getItem('cvjm-logo'); } catch (e) {}
  const im = await loadImg(lg0 || LOGO_DEF); if (im) { const h = 130, w = im.width * h / im.height; g.drawImage(im, CX - w / 2, 108, w, h); }
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  txt('URKUNDE', 400, '800 168px "Barlow Condensed",sans-serif', '#1b1a17', '14px');
  g.fillStyle = metal(CX - 420, 0, CX + 420, 0); g.fillRect(CX - 470, 336, 120, 5); g.fillRect(CX + 350, 336, 120, 5);
  txt((u.t + ' · CVJM Dettingen').toUpperCase(), 462, '700 34px "Source Sans Pro",sans-serif', top3 ? med[2] : '#1b1a17', '6px');
  let fs = 150; g.font = `800 ${fs}px "Barlow Condensed",sans-serif`; while (g.measureText(x.n).width > W - 360 && fs > 60) { fs -= 6; g.font = `800 ${fs}px "Barlow Condensed",sans-serif`; }
  txt(x.n, 700, g.font, '#1b1a17');
  const nw = Math.min(W - 360, g.measureText(x.n).width + 120); g.fillStyle = metal(CX - nw / 2, 0, CX + nw / 2, 0); g.fillRect(CX - nw / 2, 728, nw, 4);
  g.beginPath(); g.arc(CX, 730, 9, 0, Math.PI * 2); g.fill();
  txt('hat im Turnier den', 800, 'italic 400 40px "Source Sans Pro",serif', '#5a564b');
  g.save(); g.shadowColor = 'rgba(0,0,0,.18)'; g.shadowOffsetY = 4; g.shadowBlur = 8; txt(x.pl + '. Platz', 920, '800 130px "Barlow Condensed",sans-serif', top3 ? (() => { const r = g.createLinearGradient(CX - 260, 820, CX + 260, 940); r.addColorStop(0, med[2]); r.addColorStop(.5, med[0]); r.addColorStop(1, med[2]); return r; })() : '#1b1a17'); g.restore();
  txt('belegt.', 978, 'italic 400 40px "Source Sans Pro",serif', '#5a564b');
  // Statistik als Kacheln
  if (u.x && u.a) {
    const it = [['Ø', u.a.toFixed(1)], ['180er', String(u.m)], ['Höchstes Finish', String(u.h || '–')], ['Bestes Leg', u.l ? u.l + ' Darts' : '–']], bw = 230, gap = 20, x0 = CX - (it.length * bw + (it.length - 1) * gap) / 2;
    it.forEach(([l, v], k) => { const bx = x0 + k * (bw + gap); g.fillStyle = 'rgba(255,255,255,.75)'; g.strokeStyle = 'rgba(27,26,23,.2)'; g.lineWidth = 2; g.beginPath(); (g.roundRect ? g.roundRect(bx, 1000, bw, 92, 14) : g.rect(bx, 1010, bw, 92)); g.fill(); g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#1b1a17'; g.font = '800 44px "Barlow Condensed",sans-serif'; g.fillText(v, bx + bw / 2, 1048); g.fillStyle = '#7a7466'; g.font = '600 20px "Source Sans Pro",sans-serif'; g.fillText(l.toUpperCase(), bx + bw / 2, 1078); });
  }
  // Fuß
  g.font = '400 28px "Source Sans Pro",sans-serif'; g.fillStyle = '#5a564b'; g.textAlign = 'left';
  g.fillText('Dettingen, ' + (u.d || new Date().toLocaleDateString('de-DE')), 140, 1156);
  return c;
}
const fname = s => String(s).replace(/[^\wäöüÄÖÜß-]+/g, '-').replace(/^-+|-+$/g, '') || 'Spieler';
async function urkView() { // Handy nach dem Scannen: Urkunde anzeigen und speichern
  document.body.classList.add('urkmode');
  const w = document.createElement('div'); w.id = 'urkv'; document.body.appendChild(w);
  let u; try { u = unb64u(location.hash.slice(5)); } catch (e) { w.innerHTML = '<p>Dieser QR-Code ist ungültig.</p>'; return; }
  w.innerHTML = '<p>Urkunde wird erstellt …</p>';
  const c = await urkunde(u, false), url = c.toDataURL('image/png'), fn = `Urkunde-${fname(u.n)}.png`;
  w.innerHTML = `<h2>🏆 ${esc(u.n)} · ${u.pl}. Platz</h2><p>${esc(u.t)}</p><img alt="Urkunde" src="${url}"><div><a class="urkdl" download="${esc(fn)}" href="${url}">⬇ Urkunde speichern</a><button class="urkdl" id="urksh" hidden>Teilen …</button></div><p class="urkhint">Auf dem iPhone: Bild gedrückt halten › „Zu Fotos hinzufügen“.</p>`;
  try { c.toBlob(b => { const file = new File([b], fn, {type: 'image/png'}); if (navigator.canShare && navigator.canShare({files: [file]})) { const sb = $('urksh'); sb.hidden = false; sb.onclick = () => navigator.share({files: [file], title: 'Urkunde'}).catch(() => {}); } }); } catch (e) {}
}
