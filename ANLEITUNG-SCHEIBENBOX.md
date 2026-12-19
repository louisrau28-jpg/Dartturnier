# Scheibenbox: Darts automatisch erkennen mit OpenDarts

**So hängt es zusammen:**
Kameras → **OpenDarts** erkennt den Dart → **Scheibenbox** schickt ihn weiter → **euer Dartcounter** auf dem iPad zählt

OpenDarts und die Scheibenbox laufen zusammen auf einem PC an der Scheibe. OpenDarts ist kostenlose, freie Software (https://github.com/richiela/opendarts).

> **Stand:** Die Scheibenbox ist mit einem nachgebauten OpenDarts getestet, noch nicht mit echten Kameras. OpenDarts selbst ist jung (seit September 2026). Erst ausgiebig im Training testen, dann beim Turnier benutzen.

---

## 1. Was du brauchst (für eine Scheibe)

| Teil | Worauf achten |
|---|---|
| 3 USB-Kameras | z. B. OV9732, 100°, 1280x720. Prüfen, ob wirklich drei geliefert werden |
| Lichtring | gleichmäßiges Licht ohne Schatten |
| PC mit Windows oder Linux | OpenDarts nennt keine Mindestwerte. Als Anhaltspunkt: Intel i3 oder Ryzen ab 2018, 8 GB RAM |
| USB | jede Kamera direkt an einen eigenen Anschluss am PC, nicht alle an einen Verteiler |
| Halter | 3D-Druck, rund um die Scheibe verteilt |

Der PC braucht Internet (WLAN oder Kabel). Pro Scheibe ein eigener PC mit drei Kameras.

## 2. Kameras anbringen

1. Die drei Kameras mit etwa gleichem Abstand rund um die Scheibe befestigen (je etwa ein Drittel des Kreises).
2. Jede Kamera schräg von vorn auf die Scheibe richten. Sie muss die **ganze** Scheibe sehen.
3. Fest verschrauben. Verrutscht eine Kamera, muss neu eingemessen werden.
4. Schärfe an der Linse drehen, bis die Drähte der Scheibe scharf sind. Das geht am besten in Schritt 4 mit der Vorschau.

## 3. OpenDarts installieren (Windows)

PowerShell öffnen (Windows-Taste, „PowerShell“ tippen, Enter) und nacheinander eingeben:

```powershell
winget install --id Git.Git -e --source winget
```

```powershell
winget install --id Python.Python.3.12 -e --source winget
```

**PowerShell schließen und neu öffnen**, dann:

```powershell
git clone https://github.com/richiela/opendarts.git "$HOME\opendarts"
```

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\opendarts\run.ps1"
```

Der erste Start dauert länger, weil noch Teile geladen werden. Das Fenster **offen lassen**: Es ist das laufende Programm.

**Achtung:** In diesem Fenster nicht `Strg+C` drücken, auch nicht zum Kopieren. Das beendet OpenDarts, und die Seite geht nicht mehr auf.

Ab dem zweiten Mal reicht ein Doppelklick auf **`opendarts-start.bat`** im Ordner `scheibenbox`.

## 4. OpenDarts einstellen

1. Im Browser auf diesem PC `http://localhost:8420` öffnen.
2. Reiter **Config**: den drei Plätzen je eine Kamera zuordnen. In der Vorschau prüfen, ob alle drei die ganze Scheibe scharf zeigen.
3. Ebenfalls unter **Config**: die Zeit bis zur automatischen Abschaltung auf **0** stellen. Sonst geht die Erkennung nach 15 Minuten ohne Wurf aus.
4. Alle Darts aus der Scheibe ziehen und **Start** drücken. Beim ersten Mal misst OpenDarts die Scheibe selbst ein.
5. Einen Dart werfen. Er muss richtig angezeigt werden.

Kamera oder Scheibe verschoben? Darts ziehen und **Calibrate** drücken.

### Der 50-Dart-Test

Wirf 50 Darts, auch auf Doppel, Triple und Bull, und schreib jeden Fehler auf.

- **0 bis 2 Fehler:** weiter mit Schritt 5.
- **Mehr:** Licht, Schärfe und Befestigung prüfen, neu einmessen und noch einmal testen.

## 5. Scheibenbox starten

1. Den Ordner `scheibenbox` auf den PC an der Scheibe kopieren.
2. Doppelklick auf **`start.bat`**. Fragt Windows nach der Firewall, nur **private Netzwerke** erlauben.
3. Im Browser `http://localhost:8090` öffnen. Bei OpenDarts muss **✅ erkennt Würfe** stehen.

Damit die Box beim Einschalten von selbst startet: `Windows-Taste + R`, `shell:startup` eingeben und dort eine Verknüpfung zu `start.bat` ablegen. Genauso geht es mit einer Verknüpfung zu `opendarts-start.bat`. **Start** in OpenDarts muss trotzdem jedes Mal gedrückt werden.

Unter Linux: im Ordner `scheibenbox` den Befehl `bash install.sh` ausführen, dann startet die Box immer mit.

## 6. Mit dem Dartcounter verbinden

Vorher muss die neue Version der Turnier-Seite online sein.

1. Am Turnier-Rechner **Scheibe verbinden** und den QR-Code wie immer mit dem iPad scannen.
2. Den **4-stelligen Code** dieser Scheibe ablesen (Turnier-Rechner: ⚙ Einstellungen).
3. Auf der Box-Seite `http://localhost:8090` den Code eintragen und **Verbinden** drücken.
4. Spiel starten. Auf dem iPad steht **🎯 Automatik an**.

Wird die Scheibe neu verbunden, gibt es einen neuen Code. Dann Punkt 2 und 3 wiederholen.

---

## Beim Turnier: kurze Liste

- [ ] PC an, Licht an, Darts aus der Scheibe
- [ ] OpenDarts: **Start** gedrückt
- [ ] Box-Seite: **✅ erkennt Würfe**
- [ ] Code der Scheibe eingetragen
- [ ] iPad zeigt **🎯 Automatik an**
- [ ] Ein paar Probewürfe gemacht

## So zählt die Automatik

- **Spielerwechsel:** nach drei Darts, Bust oder Checkout. Der Nächste wirft, wenn die alten Darts gezogen sind.
- **Weniger als drei Darts erkannt und gezogen:** Der Rest zählt als daneben.
- **Falsch erkannt:** auf dem iPad **Dart zurück** drücken und richtig eintippen. Das geht auch direkt nach dem dritten Dart. Bitte auf dem iPad korrigieren, nicht in OpenDarts.
- **Nicht lesbar:** Der Dart zählt 0, und das iPad bittet um Korrektur.
- **Ausbullen:** Diese Darts zählen nicht. Wer anfängt, tippt ihr wie bisher an.

## Wenn etwas nicht geht

| Was du siehst | Was du tust |
|---|---|
| iPad: **⚠ Automatik aus: bitte tippen** | Von Hand weiterspielen, dann die Box-Seite ansehen |
| Box: „nicht erreichbar. Läuft OpenDarts?“ | `opendarts-start.bat` doppelklicken und in OpenDarts **Start** drücken |
| `http://localhost:8420` öffnet sich nicht | OpenDarts läuft nicht. `opendarts-start.bat` doppelklicken und das Fenster offen lassen |
| Box: „die Erkennung ist aus“ | In OpenDarts **Start** drücken |
| Box: „Kamera-Fehler“ | USB-Stecker prüfen, dann **Start** drücken |
| Box: „Code wird von keinem Turnier benutzt“ | Code vergleichen. Ist das Turnier am Rechner geöffnet? |
| Box: „kein Internet“ | WLAN prüfen. Die Box versucht es von selbst weiter |
| iPad zeigt gar nichts zur Automatik | Code stimmt nicht, oder die neue Seite ist noch nicht online |
| Viele falsche Darts | Licht und Schärfe prüfen, **Calibrate** drücken |

Fällt das Internet aus, kann es bis zu 70 Sekunden dauern, bis das iPad den Hinweis zeigt.

## Gut zu wissen

- Die Automatik läuft nur auf iPads, die als Scheibe verbunden sind, nicht im Dartcounter-Fenster am Turnier-Rechner.
- OpenDarts und die Box-Seite haben **kein Passwort**. Wer im selben WLAN ist, kann die Kamerabilder sehen und den Code ändern. Nehmt dafür kein offenes Gäste-WLAN.
- Vor einem Turnier nichts mehr aktualisieren. Ein Update kann die Erkennung verändern.
- OpenDarts speichert Bilder von jedem Wurf (etwa 0,5 bis 1,5 MB pro Dart). Unter **Config › Capture** lässt sich das abschalten.

Quellen: [OpenDarts unter Windows](https://github.com/richiela/opendarts/blob/HEAD/docs/WINDOWS.md), [Einmessen](https://github.com/richiela/opendarts/blob/HEAD/docs/CALIBRATION.md), [Schnittstelle](https://github.com/richiela/opendarts/blob/HEAD/docs/RETAIL_API.md)
