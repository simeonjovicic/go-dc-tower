# Bon-Labor

Echte Bons für die Online-Bestellung testen, ohne Drucker. Drei emulierte Drucker wie bei ra'mien go:

| Drucker | Port | In echt |
| --- | --- | --- |
| Epson am Tablet | 9100 | Bluetooth, 80 mm, 48 Zeichen pro Zeile |
| Küche (Metapace) | 9101 | Netzwerk, 72 mm bei 180 dpi, 42 Zeichen |
| Bar (Metapace) | 9102 | Netzwerk, 42 Zeichen |

Die Bons sind dieselben Bytes, die später an die echten Drucker gehen.

Der Abholbon für den Epson ist wie der GloriaFood-Bon aufgebaut, den das Team kennt: oben drei schwarze Balken (Zahlung, Abholzeit oder „Später“ mit Datum, Abholung mit Nummer), dann Kundendaten, Artikel und Total, unten „Bezahlt“ und „Nicht bezahlt“ zum Ankreuzen.
Anders als bei GloriaFood: Abholzeit und Nummer groß, kurze Nummer statt zehn Stellen, Gerichte doppelt hoch, Notizen schwarz hinterlegt, keine Steuerzeile (den Beleg macht die Kasse).

## Starten

Braucht Node 23.6 oder neuer (führt TypeScript direkt aus).

```sh
cd printer-lab
npm install
npm run drucker   # Terminal 1: Drucker starten, Vorschau auf http://localhost:3100
npm run bon       # Terminal 2: Annas Bestellung an den Epson
npm run direkt    # zusätzlich an Küche und Bar (Ausbaustufe)
npm run rush      # Mittags-Rush: drei Bestellungen an alle Drucker
npm run vorbestellung   # Vorbestellung: oben „Später“ mit Datum, wie bei GloriaFood
npm run testbon   # Testbestellung „TEST · NICHT KOCHEN“ an alle Drucker (Testwoche)
npm test          # prüft Aufbau, Extras, Vorbestellung, Umlaute, Zeilenbreite, Probebon und Drucker-Ausfall
```

## Auf echte Drucker umstellen

Gleicher Code, nur eine andere Adresse:

```sh
DRUCKER_KUECHE=192.168.1.50:9100 npm run direkt    # Metapace im Netzwerk
DRUCKER_EPSON=/dev/cu.TM-m30_012345 npm run bon    # Epson per Bluetooth am Mac gekoppelt (noch ungetestet)
ZEICHEN_EPSON=32 npm run bon                       # falls es ein 58-mm-Drucker ist
```

## Was der Emulator nicht prüft

Das muss am echten Gerät getestet werden:

- Bluetooth bricht ab, Drucker schläft ein, Tablet startet neu
- „Papier leer“ und „Deckel offen“: Der Emulator meldet keinen Status zurück. Der Tablet-Check fragt den echten Drucker danach.
- Umlaute und € auf echtem Papier (Zeichensatz PC858, `ESC t 19`)
- Zeilen mit genau voller Breite: Kommt eine Leerzeile dazwischen?
- Invers-Druck auf echtem Papier: die schwarzen Balken oben am Epson, die Notiz auch am Metapace
- Logo: Der Emulator zeigt keine Bilder

## Dateien

- `../next-app/lib/bon/escpos.ts`: ESC/POS-Baukasten (Zeichensatz, Größe, Fett, Umbruch, Schnitt). Liegt im Next-Projekt, weil der Tablet-Check im Browser denselben Code nutzt.
- `../next-app/lib/bon/probe.ts`: Probebon und Drucker-Abfrage (Modell, Papier) für den Tablet-Check
- `bons.ts`: Layouts für den Abholbon (Epson, aufgebaut wie der GloriaFood-Bon) und den Stationsbon (Küche, Bar), mit Sauce und Extras unter dem Gericht, Vorbestellung und TEST-Markierung
- `orders.ts`: Testbestellungen aus der Demo, nur erfundene Daten
- `send.ts`: schickt an Netzwerk oder Bluetooth, wartet bei Ausfall und druckt nach
- `start-drucker.ts`: startet den Emulator ([escpos-emulator](https://github.com/lezram/escpos-emulator)) mit den drei Druckern

Der Emulator ist im ganzen WLAN erreichbar, nicht nur auf diesem Rechner. Deshalb nur Testdaten schicken.
`ws` ist über `overrides` auf 8.23.1 gehoben, weil die mitgelieferte Version eine bekannte Sicherheitslücke hat.

Der Ordner `next-app/lib/bon/` hat eine eigene `package.json` mit `"type": "module"`. Ohne sie warnt Node beim Import aus dem Labor.
Plan, Checklisten und offene Punkte zum ganzen Projekt: `docs/online-bestellung/README.md`.
