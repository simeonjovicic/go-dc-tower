# Vorführung bei Lisa

Was wir zeigen, wie es genau funktioniert und welche Fragen wir damit klären.
Etwa eine Stunde, ohne Küche und Bar etwa 50 Minuten. Im Lokal zu einer ruhigen Zeit, am besten außerhalb der Öffnungszeiten, damit wir Tablet und Epson gleich mittesten. Die technische Checkliste für denselben Termin ist [vor-ort-test.md](vor-ort-test.md).

| Teil | Dauer | Was wir zeigen | Was wir danach wissen |
| --- | --- | --- | --- |
| [Einstieg](#einstieg) | 2 Min. | Worum es geht, dann startet der Wach-Test am Tablet | Wie viel Zeit Lisa hat |
| [1. Demo-Tour](#1-demo-tour) | 10 Min. | Der ganze Ablauf in 10 Schritten | Ob der Ablauf zu Lisas Betrieb passt |
| [2. Tablet-Check](#2-tablet-check) | 10 Min. | Probebon am echten Epson, Ton, Bildschirm | Wie das System druckt (Plan A oder B), Papierbreite, ob man den Ton hört |
| [3. Lisa probiert selbst](#3-lisa-probiert-selbst) | 10 Min. | Bestellen mit Extras, annehmen, ablehnen, reservieren | Was fehlt, was stört, was anders heißen muss |
| [4. Küche und Bar](#4-küche-und-bar-optional) | 10 Min. | Testbon auf den Metapace (optional) | Ob wir Küche und Bar im Netzwerk erreichen |
| [5. Fragen](#fragen-an-lisa) | 10 Min. | Fragenliste | Was wir für Angebot und Bau brauchen |
| [Zum Schluss](#zum-schluss) | 5 Min. | Wach-Test beenden, Tablet wie vorher, festhalten, wer was bis wann macht | Ob die Seite wach bleibt, nächster Termin |

Der Wach-Test läuft vom Einstieg bis zum Schluss mit, also fast eine Stunde und die meiste Zeit hinter GloriaFood, so wie später in der Testwoche. Der Tablet-Check kommt gleich nach der Tour, solange es im Lokal noch ruhig ist.

### Wenn Lisa nur 20 Minuten hat

| Teil | Dauer |
| --- | --- |
| Einstieg mit Wach-Test | 2 Min. |
| Demo-Tour ohne die „Klären“-Fragen | 5 Min. |
| Tablet-Check, Punkte 1 bis 4 | 8 Min. |
| Die fünf Fragen hier unten, dann [Zum Schluss](#zum-schluss) | 5 Min. |

Ohne diese fünf Antworten können wir kein Angebot schreiben:

1. Was muss am ersten Tag dabei sein? Mittagskarte, Vorbestellen, Online-Zahlung, „Ausverkauft“, Englisch, Gutscheine
2. Was ändert ihr heute selbst in GloriaFood, und wie oft?
3. Wer hat den Zugang zu GloriaFood und zur Domain godctower.com?
4. Wie viele Online-Bestellungen kommen an einem Tag, wie viele zu Mittag?
5. Wann soll es losgehen? Je früher, desto länger bleibt GloriaFood als Rückweg.

Selbst ausprobieren kann Lisa später über den Demo-Link in der WhatsApp-Gruppe. Küche und Bar kommen beim nächsten Besuch dran, die übrigen Fragen schicken wir in die Gruppe.

## Vorbereitung

Ein paar Tage vorher:

- [x] **Tablet-Check online stellen.** Läuft unter einer kurzen https-Adresse, die man am Tablet eintippen kann, und ist für Suchmaschinen gesperrt. Die Adresse steht absichtlich nicht im Repo. Sie zeigt einen festen Stand: Nach Änderungen neu hochladen. Ohne https-Link fällt der Tablet-Check aus: Chrome erlaubt Bluetooth-Druck und „Bildschirm bleibt an“ nur mit https. Die Adresse des Laptops im WLAN (http://192.168…) reicht am Tablet nicht, die Seite sagt dann „Die Seite läuft nicht über https“.
- [ ] **Generalprobe am eigenen Android-Handy** (Chrome, ohne Drucker, etwa 20 Minuten):
  - Den echten Link in der Chrome-App öffnen, einmal im WLAN, einmal über mobile Daten.
  - Punkt 1 zeigt Android mit Version, Chrome mit Version und „Passt“. Punkt 2 piept, Punkt 3 sagt „Geht“.
  - „Ton in 30 Sekunden“ antippen, Bildschirm aus und hinhören. Dann wissen wir schon vorher, wie sich Chrome bei dunklem Bildschirm verhält.
  - Punkt 4 bis zum Fenster: „Drucker verbinden und Probedruck“. Fragt Android, ob Chrome „Geräte in der Nähe“ finden darf: zulassen. Ohne Drucker bleibt das Fenster leer. Schließen, dann steht dort „Kein Drucker ausgewählt“. Das ist hier richtig.
  - Punkt 5: Wach-Test starten, 10 Minuten Bildschirm aus, 5 Minuten eine andere App, einmal neu laden, 1 Minute Flugmodus, dann „Test beenden“. Steht genau das im Ergebnis und im Verlauf?
  - „Ergebnis kopieren“ und „Teilen …“ in die WhatsApp-Gruppe ausprobieren. Den Link einmal aus WhatsApp antippen: Geht er in Chrome auf? Sonst muss Lisa ihn eintippen.
  - Ohne Drucker nicht zu testen: Verbindung, Probebon, Papierstand und das Zusammenspiel mit GloriaFood. Das zeigt erst der Termin, oder unser eigener Epson, sobald er da ist.
  - Ist der Link noch nicht online, geht es fürs eigene Handy auch per USB: USB-Debugging am Handy an, Kabel an den Laptop, in Chrome am Laptop `chrome://inspect` → „Port forwarding“ → Port 3000 auf `localhost:3000`. Am Handy dann `localhost:3000/demo/tablet-check/` öffnen. Den Tab am Laptop offen lassen und nichts am Code ändern, sonst lädt die Seite neu, und der Wach-Test zählt das mit. Fürs Tablet im Lokal reicht das nicht.
- [ ] Von Lisa (schon gefragt): Foto vom Typenschild des Epson und das Modell des Tablets. Dazu ein Bildschirmfoto von „Einstellungen → Tablet-Info“ mit der Android-Version. Unter Android 10 bekommt Chrome keine Updates mehr, unter Android 8 geht Plan A auf diesem Tablet nicht.
- [ ] Instagram-Bio ansehen: Steht der tote Bestell-Link noch drin? Dann sagen wir das im Einstieg.
- [ ] Festlegen, was wir bei der Betreuung zusagen. Die Demo verspricht Antwort „innerhalb von 2 Stunden“ und „kleine Änderungen inklusive“ ([README](README.md#entscheidungen-die-anstehen)).
- [ ] Mit Lisa eine ruhige Zeit ausmachen, am besten außerhalb der Öffnungszeiten. Für den Tablet-Check muss die GloriaFood-App ein paar Minuten zu sein.

Am Tag davor:

- [ ] Demo am Laptop starten und einmal komplett durchklicken: `cd next-app && npm run dev`, dann http://localhost:3000/demo/bestellung/
- [ ] Die fertige Version bauen, die ohne Internet läuft: `cd next-app && npm run build`. Im Lokal dann statt `npm run dev` im Ordner next-app `python3 -m http.server 3000 -d out` starten und http://localhost:3000/demo/bestellung/ öffnen. Einmal mit WLAN aus am Laptop durchklicken. `npm run dev` holt beim Start die Schriften aus dem Internet und nimmt ohne Netz Ersatzschriften.
- [ ] Ausdrucken: den [Notfallplan](notfallplan.md) zum Herzeigen und die [Fragenliste](#fragen-an-lisa) zum Mitschreiben, mit dem Tablet-Check-Link groß obendrauf
- [ ] Für Teil 4 das Bon-Labor installieren: `cd printer-lab && npm install`

Am Termin:

- Vor dem Reingehen die Demo starten und einmal öffnen, sonst dauert der erste Klick. Laptop am Strom, Ruhezustand aus.
- Mitteilungen am Laptop aus („Nicht stören“), alle anderen Fenster und Tabs zu. Auf dem Bildschirm ist nur die Demo.
- Ton an, Browserfenster groß, damit Handy, Tablet und Drucker nebeneinander stehen
- Seite einmal neu laden. Die Demo speichert nichts, danach ist alles auf Anfang.

## Einstieg

Ungefähr so: „GloriaFood hört am 30. April auf, umsteigen musst du so oder so. Ich zeig dir, wie es mit uns laufen würde, mit deiner Karte, deinem Tablet und deinem Drucker. Dann testen wir kurz dein Tablet, und am Ende klären wir ein paar Fragen für das Angebot.“ Dabei fragen, wie viel Zeit Lisa hat. Unter einer halben Stunde: [Kurzfassung](#wenn-lisa-nur-20-minuten-hat).

Gleich danach, wenn Lisa einverstanden ist: am Tablet die Chrome-App öffnen, den Tablet-Check-Link eintippen, bei Punkt 5 „Wach-Test starten“ antippen und GloriaFood wieder nach vorne holen. GloriaFood muss dafür nicht zu sein. So misst der Test den ganzen Termin, auch, wie sich Chrome hinter GloriaFood verhält.

Dann zwei Dinge, die wir beim Vorbereiten gefunden haben:

- Der Bestell-Link in der Instagram-Bio führt ins Leere. Nur sagen, wenn er noch dort steht.
- Bei den Garnelen-Gerichten steht in den Daten der Website H (Schalenfrüchte), bei GloriaFood B (Krebstiere). Das soll die Küche prüfen ([README](README.md#was-wir-am-2412-herausgefunden-haben), Punkte 5 und 6).

## So funktioniert die Demo

- Die Seite spielt das ganze System im Browser nach: links das Handy des Gasts, in der Mitte Lisas Tablet, rechts der Epson mit den Bons.
- Es wird nichts gespeichert oder verschickt. Bestellungen, E-Mails und Bons sind nachgestellt, alle Namen sind erfunden.
- Die Karte ist Lisas echte Abendkarte: 53 Gerichte und Getränke mit Preisen von der Website. Die Allergene der Speisen stammen von der Website, die der Getränke haben wir ergänzt. Die Extras und ihre Aufpreise haben wir angenommen.
- Über der Demo liegen vier Knöpfe: „Vorführung starten“, „Mittags-Rush: 3 Bestellungen“, „Störung zeigen: Drucker aus“ und „Ausbaustufe: Küche & Bar direkt“.
- Unter „Auch an das ist gedacht“ steht jede Funktion. Mit ★ ist sie live in der Demo, ohne ★ ist sie geplant.

Die Seite ist um Lisas drei Fragen gebaut:

| Lisas Frage | Wo die Seite antwortet |
| --- | --- |
| Funktioniert es sofort? | „Der Umstieg, ohne Risiko“: Testwoche parallel zu GloriaFood, bis 30.04. mit einem Klick zurück |
| Denkt es an Dinge, an die ich nicht denke? | „Auch an das ist gedacht“ und die Tour-Schritte 3 bis 6 |
| Was, wenn etwas nicht geht? | Tour-Schritte 5 und 9, „Wenn doch etwas ist“, dazu der Notfallplan |

## 1. Demo-Tour

„Vorführung starten · 2 Minuten“ ganz oben. Unten erscheint ein Kasten: „Zeig es“ führt den Schritt aus, „Weiter →“ geht zum nächsten, „Beenden“ bricht ab.
Die Tour stellt Rush, Pause, Drucker und Ausbaustufe zurück. Bestellungen von vorher bleiben am Tablet, für einen frischen Start die Seite neu laden.
Mit den „Klären“-Fragen dauert die Tour eher 10 als 2 Minuten. Ist die Zeit knapp, nur zeigen und mitschreiben, was Lisa von selbst sagt. Die Fragen stehen auch in der [Fragenliste](#fragen-an-lisa).

1. **Ein Gast bestellt** (Handy). Anna bestellt La Mien mit Rind und Xiao Long Bao, mit Name und E-Mail. Kein Konto, keine fremde Plattform. Liegt schon etwas im Warenkorb, nimmt die Tour das.
   - **Klären:** Reicht Name plus E-Mail oder Telefon, ohne Kundenkonto?
2. **Das Tablet piept** (Tablet). Die Bestellung ist sofort da, mit Ton und rotem Rahmen. Lisa wählt 20 Minuten und nimmt an. Der Bon druckt, Anna bekommt die Abholzeit per E-Mail.
   - **Klären:** Wer nimmt im Lokal an? Passen 15, 20, 30 und 45 Minuten als Abholzeiten?
   - **Zeigen:** Der Bon rechts ist aufgebaut wie Lisas GloriaFood-Bon: oben die schwarzen Balken, dann Kundendaten und Artikel, unten „Bezahlt“ und „Nicht bezahlt“. Neu sind die große Abholzeit, die kurze Nummer und die schwarz hinterlegte Notiz.
   - **Klären:** Fehlt etwas auf dem Bon? Was nervt euch heute daran, wenn viel los ist?
3. **Mittags-Rush** (Tablet). Drei Bestellungen kurz hintereinander, darunter ein Büro mit sieben Gerichten und drei Getränken. Lisa schaltet den Rush-Modus ein, neue Gäste sehen gleich eine längere Abholzeit.
   - **Klären:** Wie viele Online-Bestellungen kommen heute zu Mittag? Wie lange warten die Gäste in der Spitze?
4. **Von oben nach unten abarbeiten** (Drucker). Die neuen Bestellungen werden der Reihe nach angenommen, der Epson druckt einen Bon nach dem anderen.
   - **Klären:** Wie kommen die Bons heute vom Epson in die Küche? Braucht die Küche eine Kopie?
5. **Der Drucker fällt aus** (Drucker). Papier leer oder Bluetooth weg. Die nächste Bestellung kommt trotzdem an und ist gespeichert. Das Tablet zeigt die Störung, Hango bekommt eine Meldung.
   - **Klären:** Wie oft passiert das heute? Wer legt Papier nach?
6. **Drucker wieder da** (Drucker). Der wartende Bon kommt von selbst.
   - **Klären:** Was macht ihr heute, wenn GloriaFood nicht druckt?
7. **Ausbaustufe: direkt in Küche und Bar** (Drucker). Das Essen kommt auf dem Metapace in der Küche heraus, die Getränke an der Bar, der Abholbon am Epson. Niemand muss Bons tragen.
   - **Klären:** Will Lisa das? Es kommt erst nach dem Start, weil es eine App oder ein kleines Gerät im Lokal braucht.
8. **Tischreservierung** (Tablet). Eine Anfrage piept am selben Tablet, Lisa bestätigt, der Gast bekommt eine E-Mail. Samstage und Feiertage sind gesperrt.
   - **Klären:** Bestätigt Lisa jede Anfrage selbst? Bis wie viele Personen geht es online?
9. **Problem melden** (Tablet). Knopf oben am Tablet: antippen, was los ist, senden. Die Antwort kommt über die WhatsApp-Gruppe.
   - **Klären:** Wer im Team würde den Knopf benutzen? Passt WhatsApp als Kanal?
10. **Abholen und zahlen** (Handy). Anna bekommt „Abholbereit“, holt ab und zahlt an der Kasse. Unten am Tablet stehen die Bestellungen und der Umsatz von heute.
    - **Klären:** Wie kommt eine Online-Bestellung heute in die Registrierkasse? Sollen Gäste online zahlen können?

## 2. Tablet-Check

Die wichtigste technische Frage: Kann Lisas Tablet direkt aus dem Browser auf ihren Epson drucken?

- **Ja (Plan A):** Das Bestellsystem ist eine Website, die am Tablet in Chrome läuft und per Bluetooth druckt. Es muss nichts installiert werden.
- **Nein (Plan B):** Eine kleine App fürs Tablet, oder der Epson kommt per Kabel ins Netzwerk, falls er einen LAN-Anschluss hat. Das ist mehr Aufwand und gehört ins Angebot.

**Wenn das Tablet nicht mitspielt** (iPad, Android zu alt, Chrome lässt sich nicht installieren oder aktualisieren, Tablet gesperrt): den Epson trotzdem testen, mit unserem Android-Handy. Nur mit Lisas OK: Handy mit dem Epson koppeln (PIN laut Handbuch, bei vielen Epson „0000“), Tablet-Check am Handy, Probedruck. Klappt das, geht Plan A mit einem anderen Android-Tablet und ihrem Epson. Danach am Handy wieder entkoppeln und in GloriaFood einen Testdruck machen.

Lisa macht den Check selbst am Tablet, wir schauen zu. Die Seite installiert nichts und schickt nichts an uns. Die Ergebnisse merkt sie sich auf dem Tablet, damit ein Neuladen sie nicht löscht, bis jemand unten „Alles zurücksetzen“ drückt.

Vorher, damit Lisas Betrieb weiterläuft:

- In GloriaFood nachsehen: Ist eine Bestellung oder Reservierung offen? Erst abarbeiten.
- Kennt Lisa ihr GloriaFood-Passwort, falls die App sich danach neu anmelden will?
- GloriaFood nimmt auch bei geschlossenem Lokal Vorbestellungen an. Bietet die App eine Pause an: für 30 Minuten pausieren, nicht „bis Tagesende“. Oder GloriaFood bleibt so lange auf Lisas Handy offen, falls es dort läuft.
- GloriaFood-App ganz schließen, auch aus den zuletzt benutzten Apps wischen. Ein Bluetooth-Drucker spricht immer nur mit einer App.
- Chrome ist vom Wach-Test schon offen. Sonst die Chrome-App öffnen und die Adresse eintippen: Ein Link aus WhatsApp oder ein QR-Code geht auf Samsung-Tablets oft im Samsung-Browser auf.
- Lautstärke hoch

Die fünf Punkte:

1. **Gerät und Browser.** Die Seite liest System mit Android-Version, Browser mit Version, Modell und Bildschirmgröße. Dann prüft sie, ob Chrome „Web Serial“ kann: die Schnittstelle, über die eine Website mit einem Bluetooth-Drucker spricht. Auf Android geht das ab Chrome 138.
   - Mögliche Ergebnisse: „Passt“, „Chrome ist zu alt“ (im Play Store aktualisieren, Seite neu laden), „Bitte diese Seite in Google Chrome öffnen“, „Die Seite ist in einer anderen App aufgegangen“ (Chrome-App öffnen, Adresse eintippen), „Die Seite läuft nicht über https“, „iPad oder iPhone“ (dann Plan B). Auf Android 8 und 9: „Druckt, aber Chrome bekommt hier keine Updates mehr“. Darunter geht Plan A auf diesem Tablet nicht.
   - Große Tablets zeigen in Chrome oft die Desktop-Ansicht. Dann steht beim System „(Desktop-Ansicht)“. Drucken geht trotzdem.
   - **Klärt:** Plan A oder Plan B, dazu Tablet-Modell und Android-Version
2. **Ton bei neuer Bestellung.** Spielt dreimal einen Doppelpiepser, so wie später bei jeder neuen Bestellung. Lisa tippt „Gut gehört“ oder „Zu leise“. Dann „Ton in 30 Sekunden“ antippen und gleich den Bildschirm ausschalten. Danach fragt die Seite, ob es trotzdem gepiept hat.
   - **Klärt:** Hört man das Tablet in der Küche, auch bei laufender Dunstabzugshaube? Sonst kommt ein kleiner Lautsprecher dazu. Hört man Bestellungen auch bei dunklem Bildschirm? Sonst muss der Bildschirm an und die Bestellseite vorne bleiben.
3. **Bildschirm bleibt an.** Die Seite bittet Chrome, den Bildschirm nicht abzuschalten (Wake Lock).
   - **Klärt:** Schläft das Tablet ein, während Bestellungen kommen? Geht es nicht, in den Tablet-Einstellungen den Bildschirm-Timeout auf das Maximum stellen.
4. **Probedruck auf dem Epson.** Chrome zeigt ein Fenster mit den gekoppelten Bluetooth-Geräten, Lisa tippt den Epson an. Die Seite verbindet sich, fragt den Drucker nach Hersteller, Modell und Papierstand und druckt den Probebon. Danach fragt sie: „Ist ein Bon herausgekommen?“
   - Mögliche Ergebnisse: Name des Druckers oder „meldet kein Modell“, Verbindung per Bluetooth, Papier „ok“, „fast leer“, „leer“ oder „keine Antwort“
   - **Klärt:** Klappt die Verbindung überhaupt? Welches Modell genau, damit wir für die Testwoche dasselbe kaufen? Meldet er den Papierstand, damit das Tablet vor leerem Papier warnen kann?
5. **Bleibt die Seite wach?** Läuft schon seit dem Einstieg. Sonst jetzt „Wach-Test starten“, dann geht der Termin normal weiter. Das Tablet darf benutzt werden, auch GloriaFood, denn der Wach-Test braucht den Drucker nicht. Zum Schluss Chrome wieder öffnen und „Test beenden“.
   - So misst er: Die Seite zählt jede Sekunde mit. Fehlen Sekunden, lief sie nicht. Sie merkt, wann sie nicht vorne war (Bildschirm aus, andere App) und ob Chrome sie verworfen und neu geladen hat. Alle 30 Sekunden fragt sie kurz ihr eigenes Favicon ab, um zu sehen, ob das Internet da ist. Daten schickt sie dabei keine. Dazu liest sie Akku und Ladegerät, prüft, ob der Ton bereit ist, und hält den Bildschirm an.
   - Mögliche Ergebnisse: „Hält“, „Hält, mit Hinweisen“ (z. B. nicht am Strom, Internet kurz weg, Ton blockiert), „Hält, solange die Seite vorne ist“ (im Hintergrund friert Android sie ein), „Chrome hat die Seite verworfen“ oder „Die Seite stand still, obwohl sie vorne war“. In den ersten 10 Minuten steht nur „Läuft seit …“, wer früher beendet, bekommt den Hinweis „Der Test war kurz“. Dazu kommen die Zahlen und ein Verlauf mit Uhrzeiten.
   - **Klärt:** Reicht Plan A auch für den Alarm, nicht nur fürs Drucken? Muss die Bestellseite vorne fixiert werden? Ist das WLAN stabil, hängt das Tablet am Strom? Braucht der Ton nach einem Neuladen einen Tipp? Und für die Testwoche: Reicht ein Tablet für GloriaFood und uns, oder braucht es ein zweites?

### Den Probebon lesen

Bon fotografieren, darauf sehen wir alles:

| Auf dem Bon | Passt, wenn | Sonst |
| --- | --- | --- |
| „#1041“ groß | groß und fett gedruckt | Bestellnummer anders hervorheben |
| Drucker, Papier, Tablet | dieselben Angaben wie im Ergebnis | – |
| Zeichen-Test: `äöü ÄÖÜ ß € é è à ç ñ` und `"Größe" - Soße 12,50 €` | alle Zeichen richtig. Anführungszeichen und Gedankenstrich druckt der Bon absichtlich als `"` und `-`. | Falscher Zeichensatz, den stellen wir um |
| Breiten-Test: Linien mit 32, 42 und 48 Zeichen, jede endet mit `\|` | Die längste Linie, die noch in einer Zeile mit `\|` endet, ist die Breite. 48 oder 42 heißt 80-mm-Papier, 32 heißt 58 mm. | Bricht schon die 32er-Linie um: Foto schicken |
| „!! Notiz weiß auf schwarz“ | weiße Schrift auf schwarzem Balken | Notizen anders hervorheben |
| „Kleine Schrift für Hinweise“ | lesbar | Hinweise in normaler Schrift |
| Ende | Bon wird abgeschnitten | Drucker hat keinen Abschneider, auch gut |

### Den Wach-Test lesen

| Zeile | Gut | Sonst |
| --- | --- | --- |
| Aussetzer, obwohl vorne | keine | Tablet zu schwach oder Energiesparmodus an. Ernst nehmen, Plan B prüfen. |
| Nicht vorne | Hauptsache, es kam vor | Kam es nie vor: einmal den Bildschirm ausschalten, sonst wissen wir nichts über den Hintergrund |
| Längste Pause im Hintergrund | „keine“ oder „nur gebremst“ (Pausen bis 90 Sekunden) | „eingefroren“: Im Hintergrund schläft die Seite. Die Bestellseite muss vorne bleiben (App fixieren). |
| Von Chrome verworfen | nie | Akku-Optimierung für Chrome ausschalten und nochmal testen. Passiert es dann noch: Plan B |
| Internet weg | nie | WLAN prüfen. Bestellungen kommen danach nach, aber in der Zeit piept nichts. |
| Strom | am Ladegerät | Ladegerät dauerhaft anstecken |
| Ton bereit | ja | Nach einem Neuladen braucht der Ton einen Tipp. Dafür bekommt die Bestellseite einen Startknopf. |
| Bildschirm bleibt an | ja | Bildschirm-Timeout hoch oder „Aktiv lassen“, solange das Tablet lädt |

Beim Termin nichts umstellen, nur messen. Die Einstellungen für den Betrieb stehen in der [Umstiegs-Checkliste](umstieg-checkliste.md#6-livegang).

### Ergebnis schicken

Unten auf der Seite steht das Ergebnis als Text, der Wach-Test ist mit drin. „Ergebnis kopieren“ oder „Teilen …“, dann in die WhatsApp-Gruppe, zusammen mit dem Foto vom Bon.
Zweimal schicken: gleich nach dem Probedruck und zum Schluss mit dem fertigen Wach-Test.
Nach dem Probedruck gleich GloriaFood wieder öffnen: eine Pause aufheben, nachsehen, ob in der Zwischenzeit etwas kam, und einen Testdruck machen. Der Wach-Test läuft dabei in Chrome weiter.

### Wenn etwas hakt

| Problem | Was tun |
| --- | --- |
| Der Epson ist im Fenster nicht zu sehen | Chrome zeigt nur gekoppelte Geräte. Steht er in den Bluetooth-Einstellungen des Tablets: GloriaFood ganz schließen, nochmal versuchen. Nur wenn er dort fehlt, koppeln. Nie entkoppeln, sonst muss GloriaFood ihn neu einrichten. |
| Android fragt, ob Chrome „Geräte in der Nähe“ finden darf | „Zulassen“. Sonst zeigt das Fenster keine Drucker. |
| „Verbindung zum Drucker klappt nicht“ | Die GloriaFood-App hält den Drucker oft im Hintergrund: Einstellungen → Apps → GloriaFood → „Beenden erzwingen“, nochmal versuchen. Sonst Drucker aus und wieder ein. |
| „Beim Drucken ist etwas schiefgegangen“ | Drucker aus und wieder ein, nochmal versuchen. Den Text darunter fotografieren. |
| Probebon geschickt, aber nichts kommt | Papier drin, Deckel zu? Dann „Nein“ antippen. Auch das ist ein Ergebnis. |
| „Papier: keine Antwort“ | Bei manchen Modellen normal. Ob gedruckt wird, zeigt der Bon. |
| GloriaFood druckt danach nicht | Drucker aus und wieder ein, Testdruck wiederholen. Sonst in den Druckereinstellungen der GloriaFood-App den Epson neu auswählen. |
| Kein Internet im Lokal | Ist die Seite geladen, gehen die Punkte 1 bis 4 auch ohne Internet. Nicht neu laden. Sonst das Tablet kurz in den Handy-Hotspot, danach zurück ins Lokal-WLAN und den Hotspot am Tablet entfernen. |
| „Ergebnis kopieren“ klappt nicht | Screenshot der Seite schicken. |
| Wach-Test: „Ton blockiert, braucht einen Tipp“ | „Ton wieder freigeben“ antippen. Das kommt nach einem Neuladen und ist genau das, was wir wissen wollen. |
| Wach-Test zeigt alte Zahlen von einem früheren Versuch | Unten „Alles zurücksetzen“, dann neu starten |

## 3. Lisa probiert selbst

Lisa den Laptop geben. Vorher sagen: Extras und Aufpreise haben wir geschätzt, die Allergene sind noch nicht mit der Küche geprüft. Die echten Daten holen wir aus GloriaFood.

Gut zum Ausprobieren:

- **Gericht mit Einlage und Extras.** Bei La Mien auf + tippen, Einlage wählen (z. B. Ente), ein Extra dazu (z. B. „Kokoscurry dazu“), Menge. Preis und Allergene ändern sich mit.
  - **Klären:** Stimmen Einlagen, Extras und Aufpreise? Die Extras sind unsere Annahme.
- **Allergene.** Unter jedem Gericht stehen die Buchstaben. Die Legende steht unter „Allergene erklärt“ über „Deine Bestellung“, zum Aufklappen.
  - **Klären:** Die [Allergen-Liste](README.md#was-wir-am-2412-herausgefunden-haben) mit der Küche durchgehen.
- **Bestellen.** Warenkorb, Name und E-Mail oder Telefon, Anmerkung, „Zahlungspflichtig bestellen“. Der Knopf muss so heißen, sonst ist der Gast nicht an die Bestellung gebunden (§ 8 FAGG).
  - **Klären:** Was schreiben Gäste heute in die Anmerkung?
- **Ablehnen.** Am Tablet „Ablehnen“, dann ein Grund: „Gerade zu viel los“, „Gericht ausverkauft“ oder „Wir schließen bald“. Der Gast sieht den Grund.
  - **Klären:** Fehlt ein Grund?
- **Nicht reagieren.** Eine Bestellung liegen lassen. Der Countdown zeigt, wann sie automatisch abgesagt wird.
  - **Klären:** Sind 5 Minuten richtig?
- **Pausieren.** „Bestellungen pausieren“ am Tablet. Das Handy zeigt sofort, dass gerade pausiert ist.
  - **Klären:** Wann würdet ihr pausieren?
- **Fertig melden.** Bei einer angenommenen Bestellung: „Fertig, Gast benachrichtigen“ oder „Bon nochmal drucken“. Danach „Abgeholt und bezahlt“, darüber steht der Betrag für die Registrierkasse.
  - **Klären:** Passt das zum Ablauf an der Kasse?
- **Reservieren.** Am Handy „Tisch reservieren“: Tag, Uhrzeit, Personen. Die Demo zeigt die nächsten 6 Tage mit den Zeiten von GloriaFood (Mo–Fr 11:00–20:30, So 11:00–16:00), frühestens 30 Minuten im Voraus. Samstage und Feiertage sind ausgegraut.
  - **Klären:** Stimmen die Zeiten? Wie weit im Voraus soll man reservieren können?
- **Funktionsliste.** „Auch an das ist gedacht“ unter der Demo.
  - **Klären:** Was muss am ersten Tag dabei sein? Vor allem Mittagskarte, Vorbestellen, Online-Zahlung, „Ausverkauft“, Englisch und Gutscheine.

## 4. Küche und Bar (optional)

Nur mit Lisas OK und wenn in der Küche gerade nichts los ist.

**So funktioniert es:** Die Metapace in Küche und Bar hängen im Netzwerk und nehmen Druckaufträge auf Port 9100 an. Der Laptop kommt ins selbe WLAN, und das Bon-Labor schickt einen Testbon direkt an ihre IP-Adressen:

```sh
cd printer-lab
DRUCKER_KUECHE=192.168.x.x:9100 DRUCKER_BAR=192.168.x.y:9100 npm run testbon
```

- Die IP-Adresse steht auf dem Selbsttest-Bon des Druckers. Meist druckt er ihn, wenn man beim Einschalten die Vorschub-Taste gedrückt hält.
- Vorher ohne Druck prüfen, ob der Laptop den Drucker erreicht: `nc -z -G 2 192.168.x.x 9100 && echo erreichbar`. Kommt nichts, ist der Laptop im falschen WLAN oder die IP stimmt nicht. Dasselbe gilt, wenn das Labor nach gut einer Minute „Küche: nach 10 Versuchen nicht erreichbar“ meldet.
- Der Testbon sagt oben und unten „TEST · NICHT KOCHEN“.
- Der Epson-Teil geht an den Emulator am Laptop. Läuft der nicht (`npm run drucker`), meldet das Labor nach etwa 20 Sekunden, dass der Epson nicht erreichbar ist. Das ist egal, Küche und Bar drucken trotzdem.

**Klärt:**

- Erreichen wir die Metapace aus dem WLAN? Hängt das Tablet im Gäste-WLAN, sehen sich die Geräte oft nicht.
- Stimmen Umlaute, €-Zeichen und 42 Zeichen pro Zeile auf echtem Papier?
- Druckt die Kasse ungestört weiter, wenn gleichzeitig unser Bon kommt?

Die ganze technische Checkliste fürs Lokal, mit Bestandsaufnahme und Ausfällen: [vor-ort-test.md](vor-ort-test.md).

## Fragen an Lisa

Zum Mitschreiben. Was die Demo oder der Tablet-Check schon beantwortet hat, einfach abhaken.

**Betrieb**

- [ ] Wer nimmt die Bestellungen am Tablet an? In welcher Sprache soll das Tablet sein?
- [ ] Wie viele Online-Bestellungen kommen an einem normalen Tag, wie viele in der Mittagsspitze?
- [ ] Welche Abholzeiten sind realistisch? (Demo: 15, 20, 30, 45 Minuten)
- [ ] Automatische Absage nach 5 Minuten ohne Antwort: passt das?
- [ ] Wie wird eine Online-Bestellung heute in die Registrierkasse getippt? Wie heißen die Gerichte in der Kasse? (Foto)
- [ ] Gab es bei GloriaFood Spaßbestellungen, die nie abgeholt wurden? Wie oft?
- [ ] Wo führen heute Links oder QR-Codes zu GloriaFood? Flyer, Sackerl, Tischaufsteller, Aushänge im DC Tower, Google, Instagram, Facebook ([ganze Liste](umstieg-checkliste.md#2-alle-stellen-die-heute-auf-gloriafood-zeigen)). Ab 1. Mai führen sie alle ins Leere.
- [ ] Wie viele Beschäftigte hat die GmbH? Ab 10 muss die Bestellseite barrierefrei sein ([Rechtliches](recht-entwurf.md#5-barrierefreiheit)).

**Karte**

- [ ] Einlagen, Extras und Aufpreise: Stimmt, was in der Demo steht?
- [ ] Allergene mit der Küche durchgehen ([Liste](README.md#was-wir-am-2412-herausgefunden-haben)), auch die Getränke
- [ ] Mittags- und Abendkarte: Ab wann gilt welche?
- [ ] Was ändert ihr heute selbst in GloriaFood, und wie oft? Preise, neue Gerichte, „Ausverkauft“, Öffnungszeiten, Urlaub. Wer macht das?
- [ ] Reicht für neue Gerichte und Preise eine Nachricht an uns, oder will Lisa das selbst können?
- [ ] Vorbestellen und Sushi-Platten mit 24 Stunden Vorlauf: Wie läuft das heute?
- [ ] Bei Vorbestellungen druckt GloriaFood den Bon schon beim Annehmen, oft lange vor der Abholung. Reicht das, oder soll er kurz vorher nochmal kommen?
- [ ] Sushi-Karte mit Preisen (auf der Website noch Platzhalter)
- [ ] Bier, Wein und Cocktails weiter online verkaufen? Bier und Wein ab 16, Spirituosen und Mischgetränke ab 18: Dann braucht es den Altershinweis und einen Ausweis bei der Abholung.
- [ ] Gutscheine (heute bei GloriaFood als Artikel, ein Jahr gültig): weiter online verkaufen?

**Reservierung**

- [ ] Jede Anfrage selbst bestätigen, oder automatisch, solange Platz ist?
- [ ] Bis wie viele Personen online? (Demo: 8) Größere Gruppen nur per Telefon?
- [ ] Wie weit im Voraus, wie kurzfristig? (Demo: 6 Tage, frühestens 30 Minuten vorher)
- [ ] Wie viele Plätze gibt es? Vergibt Lisa feste Tische?

**Zahlung und Kosten**

- [ ] Wie viele Gäste zahlen heute online? Muss Online-Zahlung zum Start dabei sein?
- [ ] Was zahlt Lisa heute für GloriaFood und die Online-Zahlung?
- [ ] Wer hat GloriaFood damals eingerichtet? Gibt es dort einen Vertrag oder eine Kündigungsfrist?

**Technik** (das meiste klärt der Tablet-Check)

- [ ] Tablet: Modell und Android-Version
- [ ] Epson: Foto vom Typenschild. Hat er einen Netzwerkanschluss?
- [ ] Kassensystem: Hersteller. Wie kommen die Bons heute in Küche und Bar?
- [ ] WLAN: Sind Tablet und Metapace im selben Netz? Ist es ein Gäste-WLAN?
- [ ] Wer hat den Zugang zur Domain godctower.com und zum Postfach info@godctower.com? Für ihre GloriaFood-Testbestellung hat Lisa eine andere Adresse benutzt: Welches Postfach lest ihr wirklich? Dort landen später die Antworten von Gästen.
- [ ] Wer hat den GloriaFood-Zugang? Dort gleich den Schlüssel für „Fetch Menu“ erzeugen ([wie](README.md#was-wir-am-2412-herausgefunden-haben), Punkt 7). „Push Accepted Orders“ erst, wenn der AVV unterschrieben ist.

**Gäste**

- [ ] Bestellseite auch auf Englisch?
- [ ] Reicht die Bestätigung per E-Mail, oder auch per SMS?

## Zum Schluss

**Bevor wir gehen** (5 Minuten)

- [ ] Chrome öffnen, im Tablet-Check „Test beenden“, Ergebnis noch einmal in die WhatsApp-Gruppe. Steht dort „eingefroren“ oder „verworfen“: gleich mit Lisa besprechen, was das für die Testwoche heißt.
- [ ] GloriaFood ist vorne, angemeldet und nicht pausiert, ein Testdruck kam heraus
- [ ] In GloriaFood nachgesehen: Kam während des Termins eine Bestellung oder Reservierung? Ist sie angenommen und gedruckt?
- [ ] Am Tablet ist alles wie vorher: dasselbe WLAN, kein Hotspot von uns, der Epson gekoppelt wie vorher
- [ ] Unsere Testbons aus Küche und Bar eingesammelt
- [ ] Fotos: Typenschild Epson, Kassensystem, ein GloriaFood-Bon von einer großen Bestellung mit Notiz (Gästedaten abgedeckt, einen kleinen haben wir schon), Selbsttest der Metapace. Nicht ins Repo legen, es ist öffentlich.
- [ ] Gemeinsam festhalten und gleich in die WhatsApp-Gruppe schreiben:
  - Entschieden: Plan A oder Plan B, und was am ersten Tag dabei sein muss
  - Lisa erledigt bis ______: Allergene mit der Küche prüfen, den Schlüssel für „Fetch Menu“ erzeugen (direkt an uns, nicht in die Gruppe), den Zugang zur Domain klären
  - Wir schicken bis ______: das Angebot mit Zeitplan
  - Nächster Termin: ______ (Angebot besprechen, Testwoche planen)

**Innerhalb von 24 Stunden**

- [ ] Antworten aus der Fragenliste ins Reine schreiben, privat, nicht in dieses Repo
- [ ] Kurze Nachricht an Lisa, ungefähr: „Danke für heute! Kurz zusammengefasst: Dein Tablet [kann direkt auf den Epson drucken / braucht Plan B, weil …]. Der Wach-Test sagt: [Ergebnis]. Von dir brauchen wir noch: [Liste]. Das Angebot kommt bis [Tag].“
- [ ] Dann das Angebot

## Fragen, die Lisa stellen könnte

Die Antworten beschreiben das geplante System, nicht die Demo.

- **Brauche ich neue Geräte?** Nein, wenn der Tablet-Check passt: Tablet und Epson bleiben. Für die Testwoche bringen wir einen eigenen Epson mit, weil ein Bluetooth-Drucker immer nur mit einem Gerät verbunden ist. Zeigt der Wach-Test, dass Chrome hinter GloriaFood einschläft, braucht es für die Testwoche auch ein zweites Tablet.
- **Was ist, wenn das Internet weg ist?** Die Bestellungen liegen am Server und kommen, sobald das Tablet wieder online ist. Antwortet niemand, sagt das System nach 5 Minuten ab, damit kein Gast umsonst kommt.
- **Und wenn bei euch etwas schiefgeht?** Bis 30. April bleibt GloriaFood der Rückweg: Schalter um, und die Website zeigt wieder die alten Knöpfe. Das steht im [Notfallplan](notfallplan.md).
- **Was ist nach dem 30. April, wenn GloriaFood weg ist?** Dann gibt es keinen Rückweg mehr. Deshalb soll das neue System vorher einige Wochen ohne Probleme laufen. Hakt etwas, bleiben die Bestellungen am Server gespeichert, wir bekommen automatisch eine Meldung, und du kannst die Online-Bestellungen jederzeit pausieren. Dann rufen die Gäste an. Erreichst du uns nicht: Name und Nummer des Ersatzkontakts bei Hango stehen im Notfallplan.
- **Muss ich bei Problemen lange erklären?** Nein. „Problem melden“ am Tablet oder eine Nachricht in die WhatsApp-Gruppe.
- **Kann ich Karte, Preise und Öffnungszeiten selbst ändern?** „Ausverkauft“ und „Pausieren“ schaltest du selbst am Tablet, mit einem Tipp. Feiertage und Urlaub lassen sich im Voraus sperren. Neue Gerichte, Preise und Öffnungszeiten schickst du in die WhatsApp-Gruppe, wir tragen sie ein. Kleine Änderungen sind in der Betreuung enthalten. Ob du Preise auch selbst ändern willst, klären wir heute.
- **Muss ich die ganze Karte neu eintippen?** Nein. GloriaFood hat eine Schnittstelle, darüber übernehmen wir die Karte mit Extras und Preisen. Du erzeugst dafür einmal einen Schlüssel.
- **Muss mein Team etwas Neues lernen?** Wenig. Annehmen, Abholzeit wählen und ablehnen geht wie bei GloriaFood. In der Testwoche üben alle mit Testbestellungen, die „TEST · NICHT KOCHEN“ drucken. Neben dem Tablet hängt der Notfallplan. Zur ersten Mittagszeit nach dem Umstieg sind wir dabei, vor Ort oder am Telefon.
- **Was muss ich selbst tun?** Ein paar Dinge gehen nur über dich: einmal den Schlüssel in GloriaFood erzeugen, die Allergene mit der Küche prüfen, den Zugang zur Domain klären, den Vertrag zur Auftragsverarbeitung unterschreiben und, wenn Gäste online zahlen sollen, ein Konto beim Zahlungsanbieter auf deine Firma eröffnen. In der Testwoche nimmt dein Team Testbestellungen an. Alles andere machen wir.
- **Können meine Gäste weiter online zahlen?** Ist geplant, in der Demo aber noch nicht drin. Dafür braucht es ein Konto bei einem Zahlungsanbieter auf deine Firma.
- **Was muss ich rechtlich tun?** Die Pflichten sind eingeplant: „Zahlungspflichtig bestellen“, Allergene vor dem Bestellen, Preise inklusive USt, Datenschutz. Bestellbedingungen, Datenschutztext und den Vertrag zur Auftragsverarbeitung bereiten wir vor. Prüfen lassen solltest du sie, z. B. bei der Wirtschaftskammer ([Entwurf](recht-entwurf.md)).
- **Wem gehören die Daten?** Dir. Wir verarbeiten die Gästedaten nur in deinem Auftrag, das regelt der Vertrag zur Auftragsverarbeitung. Hört die Zusammenarbeit auf, bekommst du alle Daten als Export, danach löschen wir sie bei uns. Die Domain godctower.com soll auf deine Firma laufen, wir brauchen nur Zugang zu den DNS-Einstellungen. Auf wessen Namen Hosting und Datenbank laufen, ist noch offen.
- **Was passiert mit meinen Daten bei GloriaFood?** Umsatz- und Bestellberichte exportieren wir vor dem Abschalten. Gästedaten übernehmen wir nur, wenn die Gäste dem Newsletter zugestimmt haben.
- **Was ist mit meinen QR-Codes und Links?** Alles, was heute zu GloriaFood führt, geht ab 1. Mai ins Leere. Die Links auf Website, Google, Instagram und Facebook stellen wir am Tag des Umstiegs mit dir um. Gedruckte QR-Codes müssen neu gedruckt werden. Die neuen zeigen auf eure eigene Adresse godctower.com. Die bleibt gleich, auch wenn sich dahinter einmal etwas ändert.
- **Was ist mit Leuten, die bestellen und nie kommen?** Dafür gibt es mehrere Wege, die wir mit dir abstimmen: die erste Bestellung per SMS-Code bestätigen, große Bestellungen vorab online zahlen, eine Nummer am Tablet sperren.
- **Wann ist es fertig?** Den Zeitplan legen wir mit dem Angebot fest. Je früher wir live gehen, desto länger bleibt GloriaFood als Rückweg. Vor dem 30. April soll das neue System schon einige Wochen ohne Probleme gelaufen sein.
- **Was kostet das?** Kommt mit dem Angebot, sobald klar ist, was am ersten Tag dabei sein muss.

## Was die Demo nicht ist

- Kein echtes System. Es geht keine Bestellung, keine E-Mail und kein Bon hinaus. Den einzigen echten Druck macht der Tablet-Check.
- Nicht drin: Mittagskarte mit Zeitfenstern, Vorbestellen, Online-Zahlung, „Ausverkauft“, Englisch, Gutscheine, Sushi, Wein und Cocktails. Die Demo hat nur die Abendkarte und ein paar Getränke.
- Extras und Aufpreise sind angenommen, die echten holen wir über die GloriaFood-Schnittstelle. Die Allergene kommen aus `menu-data.ts` und sind noch nicht geprüft.

Was wir für jedes Versprechen der Demo wirklich bauen müssen, steht in der [README](README.md#was-die-demo-verspricht-und-was-wir-dafür-bauen-müssen).
