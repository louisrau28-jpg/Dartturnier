// Echter Passwortschutz für Cloudflare Pages: Ohne Anmeldung liefert der Server nur die Anmeldeseite aus.
// Das Passwort steht NICHT hier, sondern als geheime Variable PASSWORT in den Cloudflare-Einstellungen.
// Auf GitHub Pages hat diese Datei keine Wirkung.
const OPEN = new Set(['/urkunde', '/urkunde.html', '/manifest.webmanifest', '/icon-180.png', '/icon-192.png', '/icon-512.png']);
const DAYS = 60, MINLEN = 10;
const enc = new TextEncoder();

async function mac(secret, text) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), {name: 'HMAC', hash: 'SHA-256'}, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(text)))].map(x => x.toString(16).padStart(2, '0')).join('');
}
async function same(a, b) { // Vergleich ohne Zeitunterschied
  const k = crypto.randomUUID(), [x, y] = await Promise.all([mac(k, a), mac(k, b)]);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}
async function loggedIn(request, pw) {
  const m = /(?:^|;\s*)cvjm_auth=(\d+)\.([0-9a-f]{64})(?:;|$)/.exec(request.headers.get('Cookie') || '');
  return !!m && +m[1] > Date.now() && same(m[2], await mac(pw, 'v1.' + m[1]));
}
const text = (t, status) => new Response(t, {status, headers: {'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store'}});

export async function onRequest({request, env, next}) {
  const url = new URL(request.url), pw = env.PASSWORT || '';
  if (OPEN.has(url.pathname)) return next();
  if (pw.length < MINLEN) return text('Gesperrt: In Cloudflare fehlt die geheime Variable PASSWORT (mindestens ' + MINLEN + ' Zeichen).', 503);
  if (url.pathname === '/anmelden' && request.method === 'POST') {
    if (request.headers.get('Origin') !== url.origin) return text('Nicht erlaubt.', 403);
    let given = ''; try { given = String((await request.formData()).get('pw') || '').slice(0, 200); } catch (e) {}
    if (!await same(given, pw)) { await new Promise(r => setTimeout(r, 1000)); return text('falsch', 401); }
    const exp = Date.now() + DAYS * 864e5, opt = '; Path=/; Max-Age=' + DAYS * 86400 + '; Secure; SameSite=Lax';
    const h = new Headers({'Cache-Control': 'no-store'});
    h.append('Set-Cookie', 'cvjm_auth=' + exp + '.' + await mac(pw, 'v1.' + exp) + opt + '; HttpOnly');
    h.append('Set-Cookie', 'cvjm_ok=1' + opt); // nur ein Hinweis für die Seite, dass sie nicht nochmal fragen muss
    return new Response(null, {status: 204, headers: h});
  }
  if (!await loggedIn(request, pw)) return new Response(LOGIN, {status: 401, headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Frame-Options': 'DENY'}});
  const r = await next(), out = new Response(r.body, r);
  out.headers.set('Cache-Control', 'private, no-cache'); out.headers.set('X-Robots-Tag', 'noindex');
  return out;
}

const LOGIN = `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="robots" content="noindex"><title>Anmeldung</title>
<link rel="manifest" href="/manifest.webmanifest"><link rel="apple-touch-icon" href="/icon-180.png"><meta name="apple-mobile-web-app-capable" content="yes">
<style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:20px;background:radial-gradient(ellipse at 50% 20%,#1d2740,#080b13 75%);color:#fff;font:17px/1.4 system-ui,sans-serif}
form{width:min(380px,100%);padding:28px;border-radius:18px;background:linear-gradient(180deg,#1d2433,#0c101a);border:1px solid #2c3548;text-align:center}img{width:96px;border-radius:50%}h1{margin:10px 0 2px;font-size:1.7rem}p{margin:0 0 16px;color:#aeb9d0}
input,button{width:100%;padding:14px;border-radius:12px;font:inherit}input{font-size:1.2rem;text-align:center;border:2px solid #33405a;background:#0d1119;color:#fff}button{margin-top:12px;border:0;background:#d3202a;color:#fff;font-weight:700;cursor:pointer}button:disabled{opacity:.5}#err{min-height:1.4em;margin:12px 0 0;color:#ff8fa5}</style></head>
<body><form id="f"><img src="/icon-192.png" alt=""><h1>CVJM Turnier</h1><p>Bitte Passwort eingeben</p><input id="pw" type="password" autocomplete="current-password" aria-label="Passwort" required autofocus><button id="b">Anmelden</button><p id="err" role="alert"></p></form>
<script>
const f=document.getElementById('f'),i=document.getElementById('pw'),b=document.getElementById('b'),e=document.getElementById('err');
f.onsubmit=async v=>{v.preventDefault();b.disabled=true;e.textContent='';try{const d=new FormData();d.set('pw',i.value);const r=await fetch('/anmelden',{method:'POST',body:d});
if(r.status===204){location.reload();return}e.textContent=r.status===401?'Falsches Passwort.':'Anmeldung gerade nicht möglich.'}catch(x){e.textContent='Keine Verbindung.'}b.disabled=false;i.select()};
</script></body></html>`;
