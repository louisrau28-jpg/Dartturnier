"""Baut aus den Quellteilen in src/ die fertige Einzeldatei dart-turnier.html (wird als index.html veröffentlicht).

Aufruf:  python build.py
Quellteile:
  src/index.html        Grundgerüst (Kopf + Seitenaufbau), bindet die Teile unten ein
  src/app.css           Aussehen der Turnierseite
  src/app.js            Programm der Turnierseite (Dashboard, Scheiben, Firebase)
  src/start.js          Startseite, Spielauswahl, Fernbedienung, Wartebild der festen Scheibe
  src/online.js         Online-Spieler: Profile, Herausfordern, Spiel zwischen zwei Orten
  src/brett.js/.css     Dartboard mit den Treffern (Turnierseite und Dartcounter)
  src/figur.js          Figuren der Spieler und Dartbots (Turnierseite und Dartcounter)
  src/figuren/*.webp    Bilder von Luigis Crew, liegen nur einmal in der Seite; der Dartcounter bekommt sie beim Öffnen
  src/urk.js            Urkunde zeichnen (Turnierseite und urkunde.html)
  src/urkunde.html      offene Seite für die Urkunden-QR-Codes
  src/dartcounter.html  Dartcounter (Scoreboard auf den Scheiben), als normale HTML-Datei
  src/vendor/qrcode.js  QR-Code-Bibliothek (MIT)
  src/fonts/*.woff2     Schriften (Source Sans Pro, Barlow Condensed, Oswald; Titelschriften t-*: OFL, Permanent Marker und Mountains of Christmas: Apache 2.0)
  src/assets/cvjm-logo.png  Standard-Logo
Platzhalter:  /*@include datei*/  /*@string datei*/  /*@fonts name*/  /*@fontstring name*/  /*@dataurl datei*/  /*@name*/  /*@figuren*/
"""
import base64, json, os, re, sys
NAME = 'Luigi 180'  # So heißt die App. Nur hier ändern, dann python build.py
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src')
rd = lambda p: open(os.path.join(SRC, p), encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(os.path.join(SRC, p), 'rb').read()).decode()
FIGS = json.dumps({f[:-5]: 'data:image/webp;base64,' + b64('figuren/' + f) for f in sorted(os.listdir(os.path.join(SRC, 'figuren'))) if f.endswith('.webp')})
FONTS = {
  'source-sans': ('Source Sans Pro', 'font-style:normal;', (400, 600, 700, 900)),
  'barlow': ('Barlow Condensed', '', (500, 600, 700, 800)),
}
OSWALD = (('latin', 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'), ('ext', 'U+0100-02BA,U+1E00-1EFF,U+20A0-20AB,U+20AD-20C4'))
TITLE = {'Bebas Neue': 'bebasneue', 'Anton': 'anton', 'Russo One': 'russoone', 'Racing Sans One': 'racingsansone', 'Teko': 'teko', 'Permanent Marker': 'permanentmarker', 'Bangers': 'bangers', 'Orbitron': 'orbitron', 'Black Ops One': 'blackopsone', 'Mountains of Christmas': 'mountainsofchristmas'}
def fontcss(name):
    if name == 'title':  # Auswahl für den Turniernamen
        return [f'@font-face{{font-family:"{n}";font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,{b64(f"fonts/t-{f}.woff2")}) format("woff2")}}' for n, f in TITLE.items()]
    if name == 'oswald':  # eine Datei für alle Schriftstärken
        return [f'@font-face{{font-family:"Oswald";font-style:normal;font-weight:400 700;font-display:swap;src:url(data:font/woff2;base64,{b64(f"fonts/oswald-{s}.woff2")}) format("woff2");unicode-range:{r}}}' for s, r in OSWALD]
    fam, extra, ws = FONTS[name]
    return [f'@font-face{{font-family:"{fam}";{extra}font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b64(f"fonts/{name}-{w}.woff2")}) format("woff2")}}' for w in ws]
def jsstr(text):  # als JS-String, sicher innerhalb von <script>
    return json.dumps(text, ensure_ascii=False).replace('</', '<\\/')
def expand(text):
    def rep(m):
        kind, arg = m.group(1), m.group(2).strip()
        if kind == 'include': return expand(rd(arg))
        if kind == 'string': return jsstr(expand(rd(arg)))
        if kind == 'fonts': return '\n'.join(fontcss(arg))
        if kind == 'fontstring': return "'" + ''.join(fontcss(arg)) + "'"
        if kind == 'dataurl': return '"data:image/png;base64,' + b64(arg) + '"'
    return re.sub(r'/\*@(include|string|fonts|fontstring|dataurl) ([^*]+)\*/', rep, text).replace('/*@name*/', NAME).replace('/*@figuren*/', FIGS)
for src, dst in (('index.html', 'dart-turnier.html'), ('urkunde.html', 'urkunde.html')):
    out = expand(rd(src))
    open(os.path.join(ROOT, dst), 'w', encoding='utf-8', newline='').write(out)
    print(dst, 'gebaut:', len(out.encode('utf-8')) // 1024, 'KB')
for f, r in (('manifest.webmanifest', r'("(?:short_)?name": ")[^"]*'), ('manifest-handy.webmanifest', r'("(?:short_)?name": ")[^"]*'), ('functions/_middleware.js', r'(<h1>)[^<]*'),
             ('pi-paket/box.py', r"(?m)^(NAME = ')[^']*"), ('scheibenbox/box.py', r"(?m)^(NAME = ')[^']*")):  # Dateien außerhalb von src, in denen der Name steht
    p = os.path.join(ROOT, f)
    if not os.path.exists(p): continue  # das Pi-Paket liegt nicht auf GitHub
    a = open(p, encoding='utf-8', newline='').read(); b = re.sub(r, lambda m: m.group(1) + NAME, a)
    if a != b: open(p, 'w', encoding='utf-8', newline='').write(b)
