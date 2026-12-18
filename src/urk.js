// Urkunde zeichnen und anzeigen: gemeinsam für die Turnierseite und die offene Seite urkunde.html
let BSVG = 0;
function boardSVG() { // Profi-Scheibe: schmale Drähte, silberne Zahlen, schwarzer Rand. Maße im Verhältnis einer echten Scheibe (Radius 125).
  const N = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], R = Math.PI / 180, D = 94, DI = 88.2, T = 59.4, TI = 53.6, B = 9, BI = 4, id = 'shine' + (++BSVG);
  const pt = (r, a) => [(r * Math.sin(a * R)).toFixed(2), (-r * Math.cos(a * R)).toFixed(2)];
  const seg = (r1, r2, a1, a2, f, c) => { const [x1, y1] = pt(r2, a1), [x2, y2] = pt(r2, a2), [x3, y3] = pt(r1, a2), [x4, y4] = pt(r1, a1);
    return `<path d="M${x1} ${y1}A${r2} ${r2} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r1} ${r1} 0 0 0 ${x4} ${y4}Z" fill="${f}" class="${c}"/>`; };
  const txt = (s, r, a, size, col, extra) => { const low = a > 90 && a < 270, [x, y] = pt(r, a); return `<text x="${x}" y="${y}" transform="rotate(${low ? a - 180 : a} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-size="${size}" font-weight="700" fill="${col}" font-family="Arial,Helvetica,sans-serif"${extra || ''}>${s}</text>`; };
  let g = '<circle r="125" fill="#0d0d0e" class="brm"/><circle r="122.4" fill="none" stroke="#2b2c2f" stroke-width="1"/>';
  N.forEach((n, i) => {
    const a1 = i * 18 - 9, a2 = a1 + 18, dark = i % 2 === 0, single = dark ? '#171717' : '#ded6c5', ring = dark ? '#e5352d' : '#0a8f48';
    g += seg(B, D, a1, a2, single, dark ? 'bsd' : 'bsl') + seg(DI, D, a1, a2, ring, dark ? 'brr' : 'brg') + seg(TI, T, a1, a2, ring, dark ? 'brr' : 'brg') + txt(n, 116.5, i * 18, 10.5, '#b9bcc2');
  });
  for (let i = 0; i < 20; i++) { const [x1, y1] = pt(B, i * 18 - 9), [x2, y2] = pt(D + 4.5, i * 18 - 9); g += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8e6df" stroke-width=".45"/>`; }
  [TI, T, DI, D].forEach(r => { g += `<circle r="${r}" fill="none" stroke="#cfcdc6" stroke-opacity=".55" stroke-width=".35"/>`; });
  g += `<circle r="${B}" class="brg" fill="#0a8f48" stroke="#cfcdc6" stroke-width=".4"/><circle r="${BI}" class="brr" fill="#e5352d" stroke="#cfcdc6" stroke-width=".3"/>`;
  g += txt('CVJM', 103.5, 0, 12, '#efe9d8', ' letter-spacing="1.2"') + txt('DETTINGEN', 103.5, 180, 8.6, '#efe9d8', ' letter-spacing=".9"'); // eigene Schrift statt der Herstellerlogos
  [45, 135, 225, 315].forEach(a => { const [x, y] = pt(121, a); g += `<rect x="-5" y="-3" width="10" height="6" rx="2.6" transform="translate(${x} ${y}) rotate(${a})" fill="#3a3b3f"/>`; });
  return `<svg viewBox="-128 -128 256 256" class="spin"><defs><radialGradient id="${id}" cx="35%" cy="28%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient></defs><g class="rot">${g}</g><circle r="125" fill="url(#${id})"/><circle r="125.6" fill="none" stroke="#1d1e21" stroke-width="2.4"/></svg>`;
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
