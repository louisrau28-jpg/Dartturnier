# Design von Luigi 180

Vorbild ist eine Anzeigetafel im Verein: große Zahlen, volle Flächen, keine Verzierung.

## Farben

| Name | Wert | Wofür |
| --- | --- | --- |
| Grün | `#064a30` | Fläche der Turnierseite |
| Dunkelgrün | `#043a25` | Eingabefelder, Nebenknöpfe, untere Leiste |
| Spielgrün | `#00743d` | Fläche des Spielers, der dran ist |
| Schwarz | `#0b0f0d` | Hintergrund der Anzeige, Schrift auf Weiß |
| Weiß | `#ffffff` | Kopfzeile, Schrift, ausgewählt |
| Rot | `#d3202a` | der wichtigste Knopf und die 180 im Namen |

## Regeln

- Wer dran ist, hat eine grüne Fläche. Kein Ring, kein Rahmen, kein Schild.
- Der Rest ist das Größte auf dem Bild. Darunter stehen die geworfenen Darts und die Summe.
- Name, Rest und Darts beginnen links auf derselben Linie.
- Auswahl als Liste, nicht als Kacheln. Ausgewählt ist weiß gefüllt.
- Nebenknöpfe sind dunkle Flächen ohne Rahmen.
- Keine Farbverläufe, keine Zierstreifen, keine Sprüche, keine Emojis.

## Schrift

Oswald auf der Turnierseite, Barlow Condensed auf der Anzeige an der Scheibe.

## Dateien

- `zeichen/zeichen.svg`: die Felder 5, 20 und 1 mit drei Darts im Triple der 20, also 180
- `zeichen/app-symbol.png`: App-Symbol
- `bilder/`: Beispiele aus der fertigen App
- Alles neu zeichnen: `node tests/design.js`

Das frühere Farbschema gibt es unter Design → Vorlagen → Kohle.
