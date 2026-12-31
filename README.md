# Luigi 180 – Dart und Turniere beim CVJM Dettingen

Eine einzige HTML-Datei (`index.html`) für Spiele und Turniere des CVJM Dettingen an der Erms:
Dart, Fußball, Tischtennis, Volleyball, Tischkicker und andere Spiele. Mit Gruppenphase,
zufälligen Gegnern, KO-Runde, Statistiken und eingebautem **Dartcounter**.
Dartscheiben-iPads werden per **QR-Code** verbunden.

- **Turnier-Rechner (Dashboard):** https://louisrau28-jpg.github.io/Dartturnier/
- **Scheibe / iPad:** https://louisrau28-jpg.github.io/Dartturnier/#board  
  (normalerweise nicht abtippen, sondern den QR-Code scannen)

---

## So läuft ein Turnier ab

1. **Turnier-Rechner** (Laptop am Beamer o. Ä.): Seite öffnen → „Dartturnier“ wählen →
   Spieler eintragen → Modus wählen → starten.
2. **Vollbild:** oben rechts auf das Symbol **⛶**. Beenden mit `Esc` oder nochmal aufs Symbol.
3. **Scheiben verbinden:** oben rechts **Einstellungen** → **Scheibe verbinden**.
   Es erscheint ein QR-Code mit 4-stelligem Code.

**Ansicht während des Turniers (Dashboard):** bewusst nur das Nötigste.
- Alle Gruppen (bzw. der KO-Baum) auf einer Seite, **automatisch so groß wie der Bildschirm** es erlaubt.
- Leiste oben: alle Scheiben (grün = verbunden, „frei“ oder „spielt A : B“), wie viele Spiele fertig sind,
  **Nächstes Spiel ▸** und – sobald alle Gruppenspiele fertig sind – **KO-Phase starten ▸**.
- Fertige Spiele grün hinterlegt (Sieger fett), laufende Spiele gelb.
- Klick auf eine freie Scheibe in der Leiste wählt direkt ein Spiel für diese Scheibe.
- Gleichstand-Hinweise erscheinen erst, wenn alle Spiele einer Gruppe fertig sind.

**Alles andere steckt in Einstellungen:** Scheiben verbinden/trennen, Spieler nachmelden oder
ausscheiden, Ergebnisse von Hand eintragen, Statistiken, Regeln, Speichern/Laden, Drucken,
Zurück zur Spielerliste/zu den Gruppen, Startseite, Vollbild.
4. **Am iPad:** QR-Code mit der Kamera scannen → Seite öffnet sich → einmal auf **⛶ Vollbild** tippen.
   Sobald die Verbindung steht, leuchtet der Punkt **grün** – auf dem iPad und am Turnier-Rechner.
5. **Spiel wählen am iPad:** Das iPad zeigt alle offenen Spiele, nach Gruppe/Runde sortiert.
   Antippen → der Dartcounter startet. Spiele, die gerade auf einer anderen Scheibe laufen, sind gesperrt.
   Hat ein Spieler schon 2 Spiele in Folge, steht ein ⚠-Hinweis dabei.
6. **Spiel fertig:** Das Ergebnis (Legs, Schnitt, 180er, Finish) geht automatisch an den
   Turnier-Rechner. Nach ein paar Sekunden zeigt das iPad wieder die Liste der nächsten Spiele,
   oben steht das letzte Ergebnis.
7. Weitere Scheibe? Einfach wieder „Scheibe verbinden“ – jede Scheibe bekommt ihren eigenen Code
   (Scheibe 1, Scheibe 2, …).

Am Turnier-Rechner kann man ein Spiel auch selbst starten (auf ein Ergebnisfeld tippen →
„Auf Scheibe X spielen“ oder „Hier im Fenster spielen“).

### Status-Punkte
| Punkt | Bedeutung |
|---|---|
| 🟢 grün | verbunden |
| ⚪ grau blinkend | wartet (QR-Code noch nicht gescannt / Turnier-Rechner noch nicht erreicht) |
| 🟠 orange | Verbindung unterbrochen (kein Lebenszeichen seit über 70 Sekunden) |

### Was passiert, wenn …
- **… der Turnier-Rechner neu lädt / abstürzt?** Seite wieder öffnen → „Dartturnier“ anklicken.
  Die Scheiben werden automatisch wieder verbunden, inzwischen fertige Ergebnisse werden übernommen.
  (Die Turnierdaten liegen im Browser des Turnier-Rechners – immer denselben Rechner und Browser benutzen!)
- **… ein iPad neu lädt?** Das laufende Spiel kommt automatisch zurück (Code steht in der Adresse).
- **… eine Scheibe nicht mehr gebraucht wird?** Einstellungen → „Trennen“. Das iPad zeigt dann
  wieder die Code-Eingabe.
- **… das Internet weg ist?** Die Scheiben-Verbindung braucht Internet (Mobilfunk reicht).
  Ohne Internet: Ergebnisse von Hand eintragen („Ergebnisse von Hand eintragen“) oder
  „Hier im Fenster spielen“.

### Sicherung
Unter **Einstellungen → Speichern** lädt das Turnier als `.json`-Datei herunter, **Laden** holt es zurück.
Vor dem Turnier und zwischendurch einmal speichern schadet nicht.

---

## iPad als Kiosk einrichten (einmalig pro iPad)

Eine Webseite darf das iPad nicht selbst „sperren“. Für echten Kiosk-Betrieb:

1. **Bildschirm an lassen:** Einstellungen → Anzeige & Helligkeit → Automatische Sperre → *Nie*
   (die Seite versucht es zusätzlich selbst per „Wake Lock“).
2. **Optional als App auf den Home-Bildschirm:** Seite in Safari öffnen → Teilen → *Zum Home-Bildschirm*.
   Dann startet sie ohne Adressleiste.
3. **Geführter Zugriff (echter Kiosk):** Einstellungen → Bedienungshilfen → *Geführter Zugriff* einschalten,
   Code festlegen. In der Dart-Seite dann **3× die Seitentaste/Home-Taste** drücken → *Starten*.
   Das iPad bleibt in der Seite, bis man wieder 3× drückt und den Code eingibt.
4. Für die Spracheingabe im Dartcounter beim ersten Mal das Mikrofon erlauben.

---

## Technik – damit wir nichts vergessen

| Was | Wo |
|---|---|
| Quellcode / Hosting | GitHub-Repo **`louisrau28-jpg/Dartturnier`**, GitHub Pages aus Branch `main`, Ordner `/` (Hauptverzeichnis) |
| Die App | `index.html` (alles in einer Datei: HTML, CSS, JavaScript, Dartcounter, QR-Code-Bibliothek) |
| `.nojekyll` | leere Datei, **nicht löschen** – sonst versucht GitHub die Seite mit Jekyll umzubauen und die Veröffentlichung schlägt fehl |
| Scheiben-Verbindung | **Firebase Realtime Database**, Projekt **`cvjm-dart`**, Standort Belgien (`europe-west1`) |
| Datenbank-Adresse | `https://cvjm-dart-default-rtdb.europe-west1.firebasedatabase.app` |
| Firebase-Konsole | https://console.firebase.google.com/project/cvjm-dart |
| Kosten | kostenloser „Spark“-Tarif, keine Kreditkarte hinterlegt |

### Wie die Verbindung funktioniert
- Jede Scheibe hat einen 4-stelligen Code. Alle Nachrichten liegen in der Datenbank unter `/r/<code>`.
- Turnier-Rechner → Scheibe: `list` (offene Spiele), `start` (Spiel starten), `hb_h` (Lebenszeichen alle 25 s), `msg`, `end` (getrennt).
- Scheibe → Turnier-Rechner: `join`, `pick` (Spiel gewählt), `done` (Ergebnis + Statistik), `hb_b` (Lebenszeichen alle 25 s).
- Die App nutzt nur die REST-Schnittstelle von Firebase (kein Firebase-SDK, kein API-Schlüssel nötig).
- Beim Trennen einer Scheibe wird `/r/<code>` gelöscht.
- **Fester Code:** Codes `0001` bis `0999` gehören fest zu einer Scheibenbox auf dem Raspberry Pi (`box.py --fest` aus dem Pi-Paket, das liegt nicht in diesem Repo). Der Eintrag `fest` hält den Code besetzt. Die Seite vergibt solche Codes nie selbst.
- **Fernbedienung:** Die Scheibe meldet jeden Wurf als `view` (Stand, Spieler, laufende Darts, in `v.h` die Trefferstellen der letzten Aufnahme). Handys schicken `cmd` (Ausbullen, Dart zurück, Dart eintippen, abbrechen). Ergebnisse liegen zusätzlich unter `done-…`, damit sie auch ankommen, wenn das Handy kurz aus war. In `hb` stehen dort die Trefferbilder der Spieler, der Aufbau ist in `src/brett.js` erklärt.
- **Scheibenbox:** Sie meldet die Darts als `ad`. Neuere Boxen (`v` ab 2) schicken je Aufnahme die Stellen auf der Scheibe mit (`p`, Millimeter ab Bull) und seit wie vielen Sekunden sie auf das Herausziehen warten (`w`). Mit `adr` bittet das Handy die Box, die Scheibe als leer anzusehen.
- **Online-Spieler:** Unter dem Code `0000` liegen Profile (`p-<id>`: Spitzname, Figur, Farbe, Bilanz), Einladungen (`i-<id>`) und Antworten (`a-<id>`). Jedes Online-Spiel hat einen eigenen Code, dort liegen die Spielstände beider Seiten (`s0`, `s1`), Lebenszeichen (`h0`, `h1`) und `bye`.
- Profile und Online-Spiele kann jeder lesen, der die Datenbank-Adresse kennt. Deshalb nur Spitznamen eintragen.
- In der Datenbank stehen nur Spielernamen, Spielstände und Statistiken der laufenden Spiele.

### Sicherheitsregeln (Firebase → Realtime Database → Regeln)
Falls sie jemals neu gesetzt werden müssen:

```json
{
  "rules": {
    "r": {
      "$code": {
        ".read": "$code.matches(/^[0-9]{4}$/)",
        ".write": "$code.matches(/^[0-9]{4}$/)",
        "$msg": {
          ".validate": "!newData.exists() || (newData.child('from').isString() && newData.child('ts').val() === now && newData.child('t').isString())"
        }
      }
    }
  }
}
```
Bedeutung: Niemand kann die ganze Datenbank auslesen; schreiben/lesen geht nur unter einem
4-stelligen Code und nur im Nachrichtenformat der App.

### Neue Version veröffentlichen
1. Geänderte Datei als `index.html` ins Repo hochladen (GitHub-Webseite: Datei öffnen → ✏️ → Inhalt ersetzen → *Commit changes*,
   oder mit `gh` / `git`).
2. Nach ca. 1 Minute ist sie online (Repo → *Actions* → „pages build and deployment“ muss grün sein).
3. Auf den iPads die Seite einmal neu laden.

### Lokal testen
Im Ordner mit der Datei: `python -m http.server 8765`, dann
`http://127.0.0.1:8765/index.html` (Rechner) und in einem zweiten Tab
`http://127.0.0.1:8765/index.html#board` (Scheibe) öffnen.

### Speicherorte im Browser (localStorage)
| Schlüssel | Inhalt |
|---|---|
| `dartturnier-v2` | das Dartturnier |
| `cvjm-v1-<sportart>` | Turniere der anderen Sportarten |
| `cvjm-ipad-ses` | verbundene Scheiben (Turnier-Rechner) |
| `cvjm-board-code` | zuletzt benutzter Code (iPad) |
| `cvjm-logo` | eigenes Logo |
| `cvjm-prof` | eigenes Online-Profil |

### Fremdcode
- QR-Code-Erzeugung: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) 1.4.4 von Kazuhiko Arase, MIT-Lizenz (in `index.html` eingebettet).

- **Barlow Condensed** (SIL Open Font License) – Scoreboard-Schrift im Dashboard und Dartcounter, eingebettet als base64.

## Dartcounter auf der Scheibe (Stand Dezember 2026)

- **Training allein oder zu mehreren:** Doppel-Training (Start mit 27 Punkten, Doppel 1 bis 20 und Vollbull), Checkout-Training (10 Reste mit je 3 Darts) und Punkte-Training (30 Darts). Rekord, letztes Ergebnis und Verlauf stehen in der Statistik beim Spieler. Training zählt nicht als Spiel oder Sieg.
- **Kamera-Test:** 12 Felder nacheinander von Hand stecken, die Anzeige nennt falsch erkannte Felder. Nur sichtbar, wenn eine Scheibe mit Automatik verbunden ist.
- **Saison-Rangliste:** in der Statistik für Monat, Quartal, Halbjahr oder Jahr. Sieg 3 Punkte, sonst 1 Punkt fürs Mitspielen, ohne Dartbots und Training.
- **Design:** Farben, Form und Zeichen stehen in `design/DESIGN.md`.
- **Scoreboard wie bei Bühnenspielen:** Figur, Name (grüne Fläche = ist dran), Restpunkte groß darunter, in der Mitte „First to …“ und Legs. Unter dem Rest stehen die geworfenen Darts mit Summe. Ist der Spieler nicht dran, bleiben sie abgedunkelt stehen, bis er wieder wirft.
- **Animationen:** Punkte zählen herunter, eingeworfene Punkte fliegen kurz auf, Bust lässt den Ring wackeln, große Einblendung bei 140+, 180, Leg und Game Shot.
- **← Anderes Spiel:** Falsches Spiel gewählt? Oben links tippen. Das Spiel wird wieder freigegeben, und direkt im Dartcounter erscheint die Liste der offenen Spiele zum Auswählen (bei bereits eingetragenen Würfen kommt vorher eine Rückfrage). Das Dashboard bleibt unverändert.
- **Stimme:**
  - Ansage (Caller) auf Englisch im Stil von Russ Bray: „One hundred and eighty!“ (langgezogen), „No score!“ bei 0 und Bust, „Game shot! And the second leg!“, „Anna, you require 40.“ und „… to throw first. Game on!“. Abschaltbar in den Einstellungen des Dartcounters (Zahnrad). Genommen wird die beste britische Männerstimme des Geräts (auf dem iPad unter Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Englisch (UK) z. B. „Daniel (Erweitert)“ laden).
  - Spracheingabe: Das Feld unter den Tasten zeigt live, was gehört wird, und danach eindeutig „✓ Erkannt: …“ oder „Nicht verstanden“. Im Hallen-Modus läuft ein Balken ab, bevor eingetragen wird. Während der Ansage hört das Mikro nicht zu.
- **Ein iPad pro Code:** Jede Scheibe merkt sich das iPad, das sie zuerst verbunden hat. Scannt ein zweites iPad denselben QR-Code, wird es abgewiesen. Ist ein iPad verbunden, zeigt der QR-Dialog statt des Codes einen Haken und „Nächste Scheibe verbinden“.
- **Spiel starten ohne Rückfrage:** Ein Klick auf ein Spiel im Dashboard schickt es sofort auf die erste freie verbundene Scheibe. Ist keine frei, öffnet sich der Dartcounter direkt am Rechner.
- **Dartcounter-Design:** schwarzer Hintergrund, weiße Schrift wie bei den Bühnen-Anzeigen.
- **Caller:** Die Ansage ist in Teile zerlegt, damit Pausen und Dehnung wie bei Russ Bray entstehen („One hundred … and … eightyyy!“, „Game shot! … and the first leg!“, „Game on!“ zum Spielbeginn).
- **Vollbild auf der Scheibe:** „⛶ Vollbild“ ist ein Schalter, er bleibt an (auch nach Neuladen), bis er wieder gedrückt wird. Solange er an ist, passt der Dartcounter auf einen Bildschirm und Wischen scrollt nicht.
- **Festes Vollbild am iPad/iPhone (empfohlen):** Safari lässt Webseiten nicht dauerhaft im Vollbild. Deshalb die Scheiben-Seite als App installieren: QR-Code scannen → Teilen ⬆ → „Zum Home-Bildschirm“ → App „Luigi 180“ öffnen. Als App läuft sie immer im Vollbild ohne Browserleisten, mit dieser Scheibe. Zusätzlich Geführter Zugriff (Einstellungen › Bedienungshilfen), damit niemand die App verlässt. Beim Einschalten von Vollbild auf iPad/iPhone erklärt die Seite das selbst. Dazu gehören `manifest.webmanifest` und die Icons `icon-180.png`, `icon-192.png`, `icon-512.png` im Repo.
- **Spracheingabe:** Der Knopf „Sprechen“ liegt in den Einstellungen des Dartcounters (Zahnrad). Das Statusfeld erscheint nur, wenn das Mikro aktiv ist.
- **Animationen im Dartcounter:** Glanz über dem Namen des Spielers am Zug, Wischer beim Spielerwechsel, pulsierender Ring, leuchtender Finish-Weg, Tasten federn beim Antippen.
- **Stimme:** Browser erlauben Sprache erst nach einem Antippen. Der Dartcounter schaltet die Stimme beim ersten Tippen frei; in den Einstellungen gibt es „Ansage testen“. Am iPhone muss der Stumm-Schalter aus sein, sonst bleibt die Ansage still.

## Automatischer Gesamttest

Im Ordner `tests/` liegt ein Test, der alles in echten Browsern durchspielt: Dashboard in Chrome, zwei iPads (Safari-Engine) über die echte Firebase-Verbindung. Geprüft werden u. a. Turnier anlegen, QR, zwei Scheiben gleichzeitig, fremdes Gerät abweisen, Spiel wählen, „Anderes Spiel“, Vollbild ohne Scrollen (auch nach Neuladen), App-Modus, Dart-Anzeige, alle Russ-Bray-Ansagen, Ergebnis am Dashboard, Start ohne Rückfrage, Neuladen des Dashboards.

```
cd tests
npm i
npx playwright install chromium webkit
node e2e.js
```

Er braucht `dart-turnier.html` im Ordner darüber (startet selbst einen lokalen Server auf Port 8765). `node design.js` zeichnet Zeichen, App-Symbole und die Beispielbilder in `design/` neu.

## Walk-on und Live-Statistik

- **Walk-on:** Beim Start jedes Matches fliegen beide Namen mit ihrer Figur auf dunklem Grund rein, dazu „VS“ und „Game on!“ (ca. 3 Sekunden, antippen überspringt).
- **Live-Statistik** unter dem Scoreboard, Werte links und rechts wie bei der PDC-Einblendung, der bessere Wert gelb: 3-Dart-Schnitt, 180, 140+, 100+, High Finish, Best Leg (Darts), Darts im laufenden Leg. Bei „Einzelne Darts“ zählen die echten Darts, bei „Summe pro Aufnahme“ 3 Darts pro Aufnahme. Auf dem Handy im Vollbild ausgeblendet (Platz).

## Cloud-Sicherung

- Der Turnierstand wird nach jeder Änderung automatisch in Firebase gesichert, unter einem eigenen 4-stelligen Code. Der Code steht im Einstellungsmenü unter „Cloud-Sicherung“, mit grünem Punkt und Uhrzeit der letzten Sicherung. Ohne Internet wird alle 30 s neu versucht.
- **Wiederherstellen** (z. B. Rechner abgestürzt): auf irgendeinem Rechner die Seite öffnen → Dartturnier → Einstellungen → „Aus Cloud laden …“ → Code eingeben. Laufende Scheiben einfach neu verbinden.
- Hinweis: Wer den 4-stelligen Code kennt, kann die Sicherung lesen (Spielernamen und Ergebnisse). Keine weiteren persönlichen Daten.

## Abgleich zwischen Laptops

- Spielernamen, Trainingsspiele und das Statistik-Archiv werden zwischen Laptops mit demselben Code abgeglichen (Firebase `/r/<code>/sync`). Das laufende Turnier wird nicht abgeglichen.
- Einmal pro Laptop: Spielerliste → „Mit anderem Laptop verbinden“ → Code des ersten Laptops eingeben. Der Code steht dort unter der Spielerliste und in den Einstellungen bei „Andere Laptops“.
- Gelöschte Namen und Umbenennungen gelten auf allen verbundenen Laptops. Test: `tests/sync.js`.
- Die Figuren reisen in der Namensliste mit, als Eintrag `fig,<name>` mit dem Vermerk „nicht da“. Ältere Versionen der Seite überlesen ihn, ohne ihn zu löschen. Ausgesuchte Figuren haben eine Zeit, die neueste gewinnt.

## Aufbau des Codes (für Änderungen)

Die veröffentlichte Seite ist weiterhin **eine einzige Datei** (funktioniert auch offline per Doppelklick). Bearbeitet wird aber in `src/`, danach `python build.py` ausführen:

| Datei | Inhalt |
|---|---|
| `src/index.html` | Grundgerüst der Seite |
| `src/app.css` | Aussehen Turnierseite / Dashboard |
| `src/app.js` | Programm: Turnier, Dashboard, Scheiben, Firebase, Cloud-Sicherung |
| `src/start.js` | Dartseite: Startseite, Spielen, Fernbedienung, Wartebild an der Scheibe |
| `src/online.js` | Online-Spieler: Profile, Herausfordern, Spiel zwischen zwei Orten |
| `src/dartcounter.html` | Dartcounter/Scoreboard auf den Scheiben (normale HTML-Datei) |
| `src/brett.js`, `src/brett.css` | Dartboard mit den Treffern, Streuung und Trefferquote (Seite und Dartcounter) |
| `src/figur.js` | Figuren der Spieler und Dartbots (Seite und Dartcounter) |
| `src/figuren/*.webp` | Bilder von Luigis Crew (400 × 400, durchsichtig), jedes liegt nur einmal in der Seite |
| `src/vendor/qrcode.js` | QR-Code-Bibliothek (MIT) |
| `src/fonts/` | Source Sans Pro, Barlow Condensed (OFL) |
| `src/assets/cvjm-logo.png` | Standard-Logo |
| `build.py` | baut daraus `dart-turnier.html` (= `index.html` im Repo). Hier steht auch der **Name der App** (`NAME`) |

**Anderer Name?** In `build.py` nur `NAME` ändern und `python build.py` ausführen. Das setzt Kopfzeile, Titel, Anmeldung, beide Manifest-Dateien und die Scheibenbox. Eine Zahl am Ende wird rot. Die Internet-Adresse und die Schlüssel im Browser (`cvjm-…`) bleiben absichtlich, sonst gehen QR-Codes und gespeicherte Spiele verloren.

Ablauf: in `src/` ändern → `python build.py` → `cd tests && node e2e.js` → `dart-turnier.html` als `index.html` hochladen.

## Siegerehrung, Urkunden und 180-Show
- Bei jeder 180 erscheint im Dartcounter groß die Figur des Spielers.
- Sobald das Finale entschieden ist, erscheint neben „… gewinnt das Turnier!“ der Knopf **Siegerehrung**. Er zeigt das Podest für die Plätze 1–3 und die Turnier-Highlights.
- Unter **Einstellungen › Siegerehrung & Urkunden** gibt es eine Urkunde für jeden Spieler als PNG-Bild, einzeln oder alle auf einmal. Dort lassen sich die Urkunden auch direkt drucken (A4 quer).
- Platzierung: Die beiden Verlierer der Halbfinals werden gemeinsam Dritte. Wer im Viertelfinale ausscheidet, wird Fünfter, und so weiter. Spieler, die in den Gruppen ausgeschieden sind, folgen nach ihrem Gruppenplatz.

## Platzierung, Gleichstand, Auswertung mit QR-Code, Testlauf
- **Einstellungen › Platzierung und Gleichstand:** Hier legst du die Reihenfolge der Kriterien fest. Standard ist Siege, dann Legdifferenz, dann Schnitt. Die Kriterien gelten nach den Punkten in der Gruppentabelle. Sie gelten auch für die Endplatzierung aller Spieler, die in derselben Runde ausgeschieden sind.
- Ist alles gleich, bekommen die Spieler denselben Platz. Liegt dieser Gleichstand genau an der Weiterkommen-Grenze, wartet der KO-Start auf das Stechen. Alternativ kann das Los automatisch entscheiden.
- **Auswertung mit QR-Code:** Diese Seite zeigt alle Spieler mit Platz und einem QR-Code. Wer den Code scannt, bekommt die eigene Urkunde aufs Handy und kann sie speichern.
- Wird ein Ergebnis von Hand eingetragen, gibt das die Scheibe frei, auf der dieses Spiel gerade läuft.
- **Einstellungen › Testlauf simulieren:** Spielt das Turnier mit Zufallsergebnissen durch, wahlweise bis zur Gruppenphase, bis Viertel- oder Halbfinale oder komplett. Dabei lassen sich eine Höchstzahl an Spielen und das Tempo einstellen.

## Passwort, Live-Schnitt, Turnierfinale
- Das Dashboard fragt beim Öffnen nach dem Passwort, einmal pro Browser-Sitzung. In der Seite steht nur ein Hash davon (in `src/app.js` die Konstante `PWH`). iPads (`#board`) und Urkunden-Links (`#urk`) fragen nicht nach dem Passwort.
- Der Schnitt (Ø) aktualisiert sich live während des Spiels, in den Gruppen und in der KO-Ansicht.
- Platzierung in der KO-Phase: Wer in derselben Runde ausscheidet, wird standardmäßig nach dem Average platziert. Die Reihenfolge lässt sich unter Einstellungen einstellen.
- Am Turnierende erscheint zuerst groß der Turniersieger mit Konfetti. Danach folgt automatisch die Siegerehrung, danach die Urkunden-Auswahl mit QR-Codes.

## Offene Urkunden-Seite und Passwortschutz auf dem Server
- `urkunde.html` (aus `src/urkunde.html` und `src/urk.js`) zeigt nur die Urkunde aus dem QR-Code. Bei jedem Update zusammen mit `index.html` hochladen.
- `functions/_middleware.js` ist ein echter Passwortschutz für **Cloudflare Pages**. Auf GitHub Pages hat er keine Wirkung. Das Passwort gehört dort in die geheime Variable `PASSWORT`, nie in dieses Repo.
- Einrichtung: siehe `ANLEITUNG-CLOUDFLARE.md`. Test: `node tests/schutz.js <Adresse> <Testpasswort>`.

## Design ändern
- **Design** (unter Einstellungen › Anzeige). Reiter: Vorlagen, Name, Farben, Hintergrund, Scheibe, Karten. Änderungen gelten sofort und werden pro Gerät gespeichert.
- „Standard“ benutzt die Farben der Dartscheibe (Schwarz, Creme, Rot, Grün) mit klaren Flächen. Das frühere Blau heißt „Nachtblau“. Insgesamt 13 fertige Vorlagen, Zufall und eigene Designs zum Merken. Dazu eigene Farben und ein eigenes Hintergrundbild, das nur im Browser liegt und nicht hochgeladen wird. Der Knopf „Standard“ setzt alles zurück.
- Speicher im Browser: `cvjm-design` (Auswahl), `cvjm-design-fav` (gemerkte Designs), `cvjm-bgimg` (Bild). Im Code: `DZ` (Optionen), `DTABS` (Reiter), `DVOR` (Vorlagen) in `src/app.js`. Test: `node tests/des.js`.
- Titelschriften `src/fonts/t-*.woff2`: Bebas Neue, Anton, Russo One, Racing Sans One, Teko, Bangers, Orbitron, Black Ops One (OFL), Permanent Marker, Mountains of Christmas (Apache 2.0).

## Dartseite: Startseite, Handy, Anzeige

- Bereiche oben, am Handy unten: **Start, Spielen, Online, Turnier, Statistik**. `#start` öffnet am Handy direkt **Spielen** (bei laufendem Turnier das Turnier), `#start=<Code>` verbindet dabei die Scheibe (QR-Code am Wartebild).
- **Spielen:** Offline-Spieler auswählen, Spielart, starten. Ist eine Scheibe verbunden, läuft das Spiel dort, und auf dem Handy öffnet sich die Fernbedienung.
- **Anzeige am Pi:** `#board=<Code>&kiosk`. Zeigt nur den Spielstand, ohne Tasten. Sobald Maus oder Finger benutzt werden, erscheinen die Tasten für 25 Sekunden.
- `manifest-handy.webmanifest` gehört zur Handy-App (Zum Startbildschirm hinzufügen) und muss mit hochgeladen werden.
- **Ausbullen mit den Kameras:** Mit der neuen Scheibenbox aus dem Pi-Paket misst die Seite selbst, wer näher am Bull ist. Ohne sie wird wie bisher angetippt.
- Tests: `node tests/fest.js <Bilderordner>` (Box, Anzeige, Handy, Online-Spiel über die echte Datenbank, räumt danach auf) und `node tests/bull.js` (Ausbullen, Knopf „Scheibe ist leer“) brauchen das Pi-Paket und liegen deshalb nicht im Repo, `node tests/breit.js` (nichts ragt seitlich heraus), `node tests/seh.js <Bilderordner>` (Bilder aller Ansichten).

## Figuren und Luigis Crew

- Jeder Spieler hat eine Figur. Ohne Auswahl bekommt er eine aus Luigis Crew, passend zum Namen und möglichst keine doppelt. Klein ist der Kopf zu sehen, groß die ganze Figur. Aussuchen: **Spielen › Figuren ändern** oder **Einstellungen › Figuren ändern**. Online-Profile haben ihre eigene Figur.
- Die zehn Dartbots heißen in der Anzeige wie ihre Figur: Nonna Rosa (Stufe 1), Beppo, Gina, Toni, Carla, Enzo, Sofia, Rocco, Bella, Luigi (Stufe 10). Gespeichert wird weiter „Dartbot 1“ bis „Dartbot 10“, damit alte Statistiken passen. Diese Namen sind für Spieler gesperrt.
- Ein Dartbot wirft jeden Dart einzeln auf die Scheibe, drei Darts dauern rund 8 Sekunden (`BOTMS` in `src/dartcounter.html`). Wie genau er trifft, steht in `BOTSG`. Er spielt X01, Cricket, Around the Clock und Shanghai. Test: `node tests/bot.js`.
- Neue Figur: in `src/figur.js` einen Eintrag in `FGF` ergänzen. Test: `node tests/figur.js <Bilderordner>`.

## Trefferbild

- Zählen die Kameras mit, zeigt ein Dartboard, wo die Darts stecken: laufend neben dem Spielstand und in der Fernbedienung, nach dem Spiel auf der Siegerkarte und in der Statistik, beim Spieler auch über die letzten Spiele zusammen.
- **Streuung:** So weit liegen zwei Darts einer Aufnahme meistens auseinander. **T20 getroffen:** Anteil der Darts auf die 20, die im Triple landen. Beides zählt nur, solange mehr als 170 Rest sind.
- Die genaue Stelle liefert nur die neue Scheibenbox. Mit einer älteren Box oder von Hand eingetippt ist nur das Feld bekannt. Test: `node tests/treffer.js`.

## Automatische Dart-Erkennung (Scheibenbox)

`scheibenbox/box.py` liest Würfe aus OpenDarts (freie Software, AGPL-3.0, läuft als eigenes Programm) und schickt sie unter dem Code der Scheibe an das iPad. Einrichtung und Einkaufsliste stehen in `ANLEITUNG-SCHEIBENBOX.md`. Test: `node auto.js` in `tests/`.
