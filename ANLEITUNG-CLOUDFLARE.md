# Umzug auf Cloudflare: Seite mit echtem Passwortschutz (kostenlos)

Am besten nach einem Turnier machen, nicht kurz davor. Die alte Seite läuft weiter, bis du Schritt 7 machst.

## 1. Daten sichern
Am Turnier-Rechner auf der **alten** Seite:
- Statistik öffnen und als Datei sichern.
- Falls ein Turnier läuft: **⚙ Einstellungen → 💾 Speichern**.

## 2. Konto anlegen
Auf https://dash.cloudflare.com/sign-up ein kostenloses Konto anlegen. Am besten die Zwei-Faktor-Anmeldung einschalten.

## 3. GitHub verbinden
1. Links **Workers & Pages** öffnen, dann **Create application**.
2. **Wichtig:** Ganz unten den Link zu **Pages** nehmen (**Get started** oder **Continue to Pages**), nicht „Worker“.
3. **Import an existing Git repository** → **GitHub**.
4. Bei der Freigabe **Only select repositories** wählen und nur **Dartturnier** anhaken.
5. **Dartturnier** auswählen → **Begin setup**.

## 4. Einstellungen beim Anlegen
| Feld | Eintrag |
|---|---|
| Project name | frei wählbar, wird zur Adresse `<name>.pages.dev` |
| Production branch | `main` |
| Framework preset | None |
| Build command | leer lassen |
| Build output directory | `/` |

Dann **Save and Deploy**. Danach zeigt die Seite „Gesperrt: In Cloudflare fehlt die geheime Variable PASSWORT“. Das ist richtig so.

## 5. Passwort setzen
1. Projekt öffnen → **Settings → Variables and Secrets → Add**.
2. Name: `PASSWORT` (genau so, in Großbuchstaben).
3. Wert: euer neues Passwort, **mindestens 10 Zeichen**, nicht 1893. Gut sind drei oder vier zufällige Wörter.
4. **Encrypt** anklicken, dann **Save**.
5. **Settings → Runtime → Fail open / closed** auf **Fail closed** stellen. Sonst wäre die Seite offen, falls das Gratis-Kontingent eines Tages aufgebraucht ist.
6. **Deployments** → beim neuesten Eintrag **Retry deployment**. Erst danach gelten die Änderungen.

## 6. Prüfen
- [ ] Privates Fenster: Es kommt nur die Anmeldung.
- [ ] Mit Passwort kommt die Startseite.
- [ ] iPad: QR-Code scannen, einmal anmelden, die Scheibe verbindet sich. Danach neu zum Home-Bildschirm hinzufügen.
- [ ] Urkunden-QR-Code mit einem fremden Handy scannen: Die Urkunde kommt ohne Passwort.
- [ ] Statistik und Turnier aus Schritt 1 laden.

## 7. Erst wenn alles geht: GitHub auf privat
GitHub → Repo **Dartturnier** → **Settings** → ganz unten **Danger Zone** → **Change visibility** → **Private**.
Damit verschwindet die alte Adresse `louisrau28-jpg.github.io/Dartturnier`. Auch die alten Urkunden-QR-Codes gehen dann nicht mehr.

## Gut zu wissen
- Die Anmeldung gilt 60 Tage pro Gerät.
- Passwort ändern: neuen Wert bei `PASSWORT` eintragen und **Retry deployment**. Alle Geräte müssen sich dann neu anmelden.
- Ohne Passwort offen bleiben nur die Urkunden-Seite, die Icons und die App-Beschreibung (`manifest.webmanifest`).
- Die Firebase-Verbindung ist davon nicht geschützt, dort gelten weiter die 4-stelligen Codes.
