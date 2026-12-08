"""Baut aus den Quellteilen in src/ die fertige Einzeldatei dart-turnier.html (wird als index.html veröffentlicht).

Aufruf:  python build.py
Quellteile:
  src/index.html        Grundgerüst (Kopf + Seitenaufbau), bindet die Teile unten ein
  src/app.css           Aussehen der Turnierseite
  src/app.js            Programm der Turnierseite (Dashboard, Scheiben, Firebase)
  src/dartcounter.html  Dartcounter (Scoreboard auf den Scheiben), als normale HTML-Datei
  src/vendor/qrcode.js  QR-Code-Bibliothek (MIT)
  src/fonts/*.woff2     Schriften (Source Sans Pro, Barlow Condensed; OFL)
  src/assets/cvjm-logo.png  Standard-Logo
Platzhalter:  /*@include datei*/  /*@string datei*/  /*@fonts name*/  /*@fontstring name*/  /*@dataurl datei*/
"""
import base64, json, os, re, sys
ROOT = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(ROOT, 'src')
rd = lambda p: open(os.path.join(SRC, p), encoding='utf-8').read()
b64 = lambda p: base64.b64encode(open(os.path.join(SRC, p), 'rb').read()).decode()
FONTS = {
  'source-sans': ('Source Sans Pro', 'font-style:normal;', (400, 600, 700, 900)),
  'barlow': ('Barlow Condensed', '', (500, 600, 700, 800)),
}
def fontcss(name):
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
    return re.sub(r'/\*@(include|string|fonts|fontstring|dataurl) ([^*]+)\*/', rep, text)
out = expand(rd('index.html'))
open(os.path.join(ROOT, 'dart-turnier.html'), 'w', encoding='utf-8', newline='').write(out)
print('dart-turnier.html gebaut:', len(out.encode('utf-8')) // 1024, 'KB')
