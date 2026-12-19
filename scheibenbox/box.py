#!/usr/bin/env python3
"""CVJM Scheibenbox: liest erkannte Darts aus OpenDarts (github.com/richiela/opendarts) und schickt sie an die Turnier-Seite.

Braucht nur Python 3.8+, keine Zusatzpakete.   Start:  python3 box.py [--code 1234]
Bedienseite im WLAN:  http://<Adresse der Box>:8090
"""
import argparse, base64, html, json, os, random, re, socket, string, struct, sys, threading, time
import urllib.request
from email.utils import parsedate_to_datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlsplit

FB = os.environ.get('BOX_FB', 'https://cvjm-dart-default-rtdb.europe-west1.firebasedatabase.app/r/')
CONF = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'box.json')
KEEP = 4          # so viele Aufnahmen stehen in jeder Nachricht, falls das WLAN kurz weg war
BEAT = 20         # Lebenszeichen in Sekunden
HOST_ALIVE = 90   # so lange gilt der Turnier-Rechner ohne Lebenszeichen als aktiv


def dart(t):
    """Ein Wurf aus OpenDarts -> 'T20', 'D16', 'S5', 'SB' (25), 'DB' (50), '0' (daneben), '?' (nicht lesbar)."""
    n = str(t.get('label') or '') if isinstance(t, dict) else ''
    if n in ('BULL', '25', 'MISS'):
        return {'BULL': 'DB', '25': 'SB', 'MISS': '0'}[n]
    m = re.fullmatch(r'[SDT](\d{1,2})', n)
    return n if m and 1 <= int(m[1]) <= 20 else '?'


class Visits:
    """Macht aus den Meldungen einzelne Aufnahmen. e: 0 läuft, 1 Darts gezogen, 2 von Hand zurückgesetzt."""
    def __init__(self):
        self.run = ''.join(random.choice(string.ascii_lowercase) for _ in range(6))
        self.seq, self.cur, self.old = 0, None, []
        self.vid, self.closed = None, None   # Aufnahme-Nummern von OpenDarts: laufend, zuletzt beendet

    def _open(self, vid, d, now):
        self.seq += 1
        self.cur, self.vid = {'s': self.seq, 'd': d, 'e': 0, 't': now}, vid

    def _close(self, e, now):
        self.cur['e'], self.cur['t'] = e, now
        self.old = (self.old + [self.cur])[-(KEEP - 1):]
        self.closed, self.cur, self.vid = self.vid, None, None

    def feed(self, st, now):
        """Schnappschuss aus /api/live; liefert True, wenn sich etwas geändert hat"""
        vid, ev = st.get('visit'), st.get('event')
        d = [dart(t) for t in (st.get('darts') or [])[:3]]
        ch = False
        if self.cur and vid == self.vid and d and d != self.cur['d']:
            self.cur['d'], self.cur['t'], ch = d, now, True
        if self.cur and (ev in ('visit_complete', 'manual_reset') or vid != self.vid or not d):
            self._close(1 if ev == 'visit_complete' else 2, now)  # nur echtes Ziehen füllt fehlende Darts auf
            ch = True
        if not self.cur and d and vid and vid != self.closed and ev not in ('visit_complete', 'manual_reset'):
            self._open(vid, d, now)
            ch = True
        return ch

    def catch_up(self, visits, now):
        """Nach einer Unterbrechung: fertige Aufnahmen nachtragen, die in der Zwischenzeit kamen"""
        ids = [v.get('visit') for v in visits]
        last = self.vid if self.cur else self.closed
        if last not in ids:
            return False
        ch = False
        for v in visits[ids.index(last):]:
            d, e = [dart(t) for t in (v.get('darts') or [])[:3]], 2 if v.get('reason') == 'reset' else 1
            if v['visit'] == self.closed or not d:
                continue
            if self.cur:
                self.cur['d'] = d
            else:
                self._open(v['visit'], d, now)
            self._close(e, now)
            ch = True
        return ch

    def message(self, now, ok):
        q = self.old + ([self.cur] if self.cur else [])
        return {'t': 'ad', 'from': 'box-' + self.run, 'run': self.run, 'ok': ok, 'ts': {'.sv': 'timestamp'},
                'q': [{'s': v['s'], 'd': list(v['d']), 'e': v['e'], 'a': int(now - v['t'])} for v in q]}


def ws_messages(url):
    """Kleiner WebSocket-Empfänger (nur Python-Bordmittel): liefert Textnachrichten, None bei Ruhe"""
    u = urlsplit(url)
    s = socket.create_connection((u.hostname, u.port or 80), timeout=5)
    try:
        s.sendall(('GET %s HTTP/1.1\r\nHost: %s\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: %s\r\n'
                   'Sec-WebSocket-Version: 13\r\n\r\n' % (u.path, u.netloc, base64.b64encode(os.urandom(16)).decode())).encode())
        buf = b''

        def send(op, data=b''):
            k = os.urandom(4)
            s.sendall(bytes([0x80 | op, 0x80 | len(data)]) + k + bytes(b ^ k[i % 4] for i, b in enumerate(data)))

        while b'\r\n\r\n' not in buf:
            c = s.recv(4096)
            if not c or len(buf) > 20000:
                raise ConnectionError('keine Antwort')
            buf += c
        head, buf = buf.split(b'\r\n\r\n', 1)
        if b' 101 ' not in head.split(b'\r\n')[0] + b' ':
            raise ConnectionError('kein OpenDarts')
        s.settimeout(10)
        text, quiet = b'', 0
        while True:
            while True:  # liegt ein vollständiges Paket im Puffer?
                if len(buf) < 2:
                    break
                n, p = buf[1] & 127, 2
                if n == 126:
                    if len(buf) < 4:
                        break
                    n, p = struct.unpack('>H', buf[2:4])[0], 4
                elif n == 127:
                    if len(buf) < 10:
                        break
                    n, p = struct.unpack('>Q', buf[2:10])[0], 10
                if n > 5_000_000:
                    raise ConnectionError('Nachricht zu groß')
                if len(buf) < p + n:
                    break
                fin, op, data, buf = buf[0] & 128, buf[0] & 15, buf[p:p + n], buf[p + n:]
                if op == 8:
                    raise ConnectionError('beendet')
                if op == 9:
                    send(10, data)
                elif op in (0, 1):
                    text += data
                    if fin:
                        yield json.loads(text)
                        text = b''
            try:
                c = s.recv(65536)
                if not c:
                    raise ConnectionError('beendet')
                buf, quiet = buf + c, 0
            except socket.timeout:
                quiet += 1
                if quiet > 2:
                    raise ConnectionError('keine Antwort')
                send(9)  # Lebenszeichen abfragen
                yield None
    finally:
        s.close()


class Box:
    def __init__(self, conf):
        self.conf, self.lock, self.wake = conf, threading.Lock(), threading.Event()
        self.v, self.ok, self.board, self.net, self.dirty = Visits(), False, 'wird gesucht …', 'noch keine Verbindung', True
        self.last = []

    def save(self):
        with open(CONF, 'w', encoding='utf-8') as f:
            json.dump(self.conf, f)

    def set_code(self, code):
        with self.lock:
            self.conf['code'] = code
            self.net, self.dirty = 'wird verbunden …', True
        self.save()
        self.wake.set()

    # ---- OpenDarts lesen
    def listen(self):
        base = self.conf['board'].rstrip('/')
        why = {'stopped': 'läuft, aber die Erkennung ist aus (in OpenDarts auf Start drücken)', 'connecting': 'startet die Kameras …',
               'camera_error': 'meldet einen Kamera-Fehler', 'no_live_capture': 'läuft ohne Kameras'}
        while True:
            try:
                for m in ws_messages(base + '/api/live'):
                    if not m or m.get('type') != 'state':
                        continue
                    recent = []
                    if m.get('event') == 'hello':
                        with urllib.request.urlopen(base + '/api/live/recent', timeout=5) as r:
                            recent = json.loads(r.read(500000)).get('visits') or []
                    ok = bool(m.get('running')) and m.get('status') in ('throw', 'takeout') and not m.get('hold')
                    with self.lock:
                        now = time.time()
                        ch = self.v.catch_up(recent, now)
                        ch = self.v.feed(m, now) or ch
                        if self.v.cur or self.v.old:
                            self.last = list((self.v.cur or self.v.old[-1])['d'])
                        if ok != self.ok:
                            self.ok, ch = ok, True
                        self.board = 'erkennt Würfe' if ok else 'wartet: ' + str(m['hold']) if m.get('hold') else why.get(m.get('status'), why['stopped'])
                        self.dirty = self.dirty or ch
                    if ch:
                        self.wake.set()
            except Exception as e:  # OpenDarts startet neu o. Ä.: weiter versuchen
                with self.lock:
                    if self.ok:
                        self.ok, self.dirty = False, True
                        self.wake.set()
                    self.board = 'nicht erreichbar (%s). Läuft OpenDarts?' % type(e).__name__
            time.sleep(1)

    # ---- an die Turnier-Seite schicken
    def host_alive(self, code):
        with urllib.request.urlopen(FB + code + '/hb_h.json', timeout=8) as r:
            m = json.loads(r.read(5000) or b'null')
            d = r.headers.get('Date')
        now = parsedate_to_datetime(d).timestamp() if d else time.time()  # Serverzeit: die Uhr der Box kann falsch gehen
        return bool(m) and now - float(m.get('ts', 0)) / 1000 < HOST_ALIVE

    def send(self):
        sent = checked = -1e9
        alive, acode = False, None
        while True:
            self.wake.wait(2)
            self.wake.clear()
            with self.lock:
                code, dirty = self.conf.get('code') or '', self.dirty
            if not code:
                continue
            now = time.monotonic()
            try:
                if code != acode or now - checked > (BEAT if alive else 5):
                    alive, acode, checked = self.host_alive(code), code, now
                if not alive:  # nichts unter einen Code schreiben, den gerade kein Turnier benutzt
                    with self.lock:
                        self.net = 'Code %s wird gerade von keinem Turnier benutzt' % code
                    continue
                if not dirty and now - sent < BEAT:
                    continue
                with self.lock:
                    msg, self.dirty = self.v.message(time.time(), self.ok), False
                req = urllib.request.Request(FB + code + '/ad.json', json.dumps(msg).encode(), {'Content-Type': 'application/json'}, method='PUT')
                with urllib.request.urlopen(req, timeout=8) as r:
                    r.read()
                sent = now
                with self.lock:
                    self.net = 'verbunden mit Code ' + code
            except Exception as e:
                with self.lock:
                    self.dirty, self.net = True, 'kein Internet oder kein Zugriff (%s), wird wiederholt' % type(e).__name__
                time.sleep(1)

    def page(self):
        with self.lock:
            code, b, n, l, ok = self.conf.get('code') or '', self.board, self.net, ' · '.join(self.last) or '–', self.ok
        e = html.escape
        return f'''<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>CVJM Scheibenbox</title><style>body{{font:18px system-ui,sans-serif;background:#10141f;color:#fff;max-width:30rem;margin:0 auto;padding:1.5rem}}
h1{{font-size:1.5rem}}input,button{{font:inherit;padding:.7rem 1rem;border-radius:.6rem;border:0}}input{{width:7rem;font-size:1.6rem;letter-spacing:.2em;text-align:center}}
button{{background:#e40038;color:#fff;font-weight:700}}p b{{display:block;font-size:.85rem;color:#aab4c8;font-weight:400}}</style>
<h1>🎯 CVJM Scheibenbox</h1><form method="post"><p><b>Code der Scheibe (steht am Turnier-Rechner unter Einstellungen)</b>
<input name="code" inputmode="numeric" pattern="[0-9]{{4}}" maxlength="4" required value="{e(code)}"> <button>Verbinden</button></p></form>
<div id="s"><p><b>OpenDarts</b>{'✅' if ok else '⚠️'} {e(b)}</p><p><b>Turnier-Seite</b>{e(n)}</p><p><b>Letzte Aufnahme</b>{e(l)}</p></div>
<script>setInterval(async()=>{{try{{const t=await(await fetch('/')).text();document.getElementById('s').innerHTML=new DOMParser().parseFromString(t,'text/html').getElementById('s').innerHTML}}catch(e){{}}}},1000)</script></html>'''


def handler(box):
    class H(BaseHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def out(self, status, body='', loc=None):
            b = body.encode()
            self.send_response(status)
            if loc:
                self.send_header('Location', loc)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def do_GET(self):
            self.out(200, box.page()) if self.path == '/' else self.out(404)

        def do_POST(self):
            o = self.headers.get('Origin')
            if o and o != 'http://' + self.headers.get('Host', ''):  # Formular einer fremden Seite
                return self.out(403)
            n = min(int(self.headers.get('Content-Length') or 0), 200)
            code = parse_qs(self.rfile.read(n).decode('ascii', 'ignore')).get('code', [''])[0]
            if re.fullmatch(r'[0-9]{4}', code):
                box.set_code(code)
            self.out(303, loc='/')
    return H


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--code', help='4-stelliger Code der Scheibe')
    ap.add_argument('--board', help='Adresse von OpenDarts')
    ap.add_argument('--port', type=int, default=8090)
    a = ap.parse_args()
    conf = {'code': '', 'board': 'http://127.0.0.1:8420'}
    try:
        with open(CONF, encoding='utf-8') as f:
            conf.update(json.load(f))
    except (OSError, ValueError):
        pass
    if a.board:
        conf['board'] = a.board
    if a.code:
        if not re.fullmatch(r'[0-9]{4}', a.code):
            sys.exit('Der Code muss 4 Ziffern haben.')
        conf['code'] = a.code
    box = Box(conf)
    for f in (box.listen, box.send):
        threading.Thread(target=f, daemon=True).start()
    print('Scheibenbox läuft. Bedienseite: http://localhost:%d' % a.port, flush=True)
    try:
        ThreadingHTTPServer(('', a.port), handler(box)).serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    main()
