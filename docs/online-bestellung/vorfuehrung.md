# Vorführung bei Lisa

Was wir zeigen, wie es genau funktioniert und welche Fragen wir damit klären.
Etwa 45 Minuten, am besten im Lokal zu einer ruhigen Zeit, damit wir Tablet und Epson gleich mittesten.

| Teil | Dauer | Was wir zeigen | Was wir danach wissen |
| --- | --- | --- | --- |
| [1. Demo-Tour](#1-demo-tour) | 5 Min. | Der ganze Ablauf in 10 Schritten | Ob der Ablauf zu Lisas Betrieb passt |
| [2. Lisa probiert selbst](#2-lisa-probiert-selbst) | 10 Min. | Bestellen mit Extras, annehmen, ablehnen, reservieren | Was fehlt, was stört, was anders heißen muss |
| [3. Tablet-Check](#3-tablet-check) | 10 Min. | Probebon am echten Epson | Wie das System druckt (Plan A oder B), Papierbreite, Ton |
| [4. Küche und Bar](#4-küche-und-bar-optional) | 10 Min. | Testbon auf den Metapace (optional) | Ob wir Küche und Bar im Netzwerk erreichen |
| [5. Fragen](#fragen-an-lisa) | 15 Min. | Fragenliste | Was wir für Angebot und Bau brauchen |

## Vorbereitung

Am Tag davor:

- [ ] Demo am Laptop starten und einmal komplett durchklicken: `cd next-app && npm run dev`, dann http://localhost:3000/demo/bestellung/
- [ ] **Tablet-Check online stellen.** Chrome erlaubt Bluetooth-Druck und „Bildschirm bleibt an“ nur auf Seiten mit https. Die Adresse des Laptops im WLAN (http://192.168…) reicht am Tablet deshalb nicht. Den Link vorher am eigenen Handy öffnen.
- [ ] Festlegen, was wir bei der Betreuung zusagen. Die Demo verspricht Antwort „innerhalb von 2 Stunden“ und „kleine Änderungen inklusive“ ([README](README.md#entscheidungen-die-anstehen)).
- [ ] Ausdrucken: den [Notfallplan](notfallplan.md) zum Herzeigen und die [Fragenliste](#fragen-an-lisa) zum Mitschreiben
- [ ] Für Teil 4 das Bon-Labor installieren: `cd printer-lab && npm install`
- [ ] Mit Lisa eine ruhige Zeit ausmachen, am besten außerhalb der Öffnungszeiten. Für den Tablet-Check muss die GloriaFood-App ein paar Minuten zu sein.

Am Termin:

- Laptop am Strom, Ton an, Browserfenster groß, damit Handy, Tablet und Drucker nebeneinander stehen
- Seite einmal neu laden. Die Demo speichert nichts, danach ist alles auf Anfang.

## Einstieg

Ungefähr so: „GloriaFood hört am 30. April auf, umsteigen musst du so oder so. Ich zeig dir, wie es mit uns laufen würde, mit deiner Karte, deinem Tablet und deinem Drucker. Dann testen wir kurz dein Tablet, und am Ende klären wir ein paar Fragen für das Angebot.“

## So funktioniert die Demo

- Die Seite spielt das ganze System im Browser nach: links das Handy des Gasts, in der Mitte Lisas Tablet, rechts der Epson mit den Bons.
- Es wird nichts gespeichert oder verschickt. Bestellungen, E-Mails und Bons sind nachgestellt, alle Namen sind erfunden.
- Die Karte ist Lisas echte Abendkarte: 53 Gerichte und Getränke mit Preisen und Allergenen von der Website. Die Extras und ihre Aufpreise haben wir angenommen.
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
Die Tour fängt immer von vorne an, egal, was vorher geklickt wurde.

1. **Ein Gast bestellt** (Handy). Anna bestellt La Mien mit Rind und Xiao Long Bao, mit Name und E-Mail. Kein Konto, keine fremde Plattform. Liegt schon etwas im Warenkorb, nimmt die Tour das.
   - **Klären:** Reicht Name plus E-Mail oder Telefon, ohne Kundenkonto?
2. **Das Tablet piept** (Tablet). Die Bestellung ist sofort da, mit Ton und rotem Rahmen. Lisa wählt 20 Minuten und nimmt an. Der Bon druckt, Anna bekommt die Abholzeit per E-Mail.
   - **Klären:** Wer nimmt im Lokal an? Passen 15, 20, 30 und 45 Minuten als Abholzeiten?
3. **Mittags-Rush** (Tablet). Drei Bestellungen kurz hintereinander, darunter ein Büro mit sieben Gerichten. Lisa schaltet den Rush-Modus ein, neue Gäste sehen gleich eine längere Abholzeit.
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

## 2. Lisa probiert selbst

Lisa den Laptop geben. Gut zum Ausprobieren:

- **Gericht mit Einlage und Extras.** Bei La Mien auf + tippen, Einlage wählen (z. B. Ente), ein Extra dazu (z. B. Kokoscurry), Menge. Preis und Allergene ändern sich mit.
  - **Klären:** Stimmen Einlagen, Extras und Aufpreise? Die Extras sind unsere Annahme.
- **Allergene.** Unter jedem Gericht stehen die Buchstaben, ganz unten auf dem Handy die Legende.
  - **Klären:** Die [Allergen-Liste](README.md#was-wir-am-2412-herausgefunden-haben) mit der Küche durchgehen.
- **Bestellen.** Warenkorb, Name und E-Mail oder Telefon, Anmerkung, „Zahlungspflichtig bestellen“. Der Knopf muss so heißen, sonst ist der Gast nicht an die Bestellung gebunden (§ 8 FAGG).
  - **Klären:** Was schreiben Gäste heute in die Anmerkung?
- **Ablehnen.** Am Tablet „Ablehnen“, dann ein Grund: „Gerade zu viel los“, „Gericht ausverkauft“ oder „Wir schließen bald“. Der Gast sieht den Grund.
  - **Klären:** Fehlt ein Grund?
- **Nicht reagieren.** Eine Bestellung liegen lassen. Der Countdown zeigt, wann sie automatisch abgesagt wird.
  - **Klären:** Sind 5 Minuten richtig?
- **Pausieren.** „Bestellungen pausieren“ am Tablet. Das Handy zeigt sofort, dass gerade pausiert ist.
  - **Klären:** Wann würdet ihr pausieren?
- **Fertig melden.** Bei einer angenommenen Bestellung: „Fertig, Gast benachrichtigen“, „Bon nochmal drucken“, „Abgeholt und bezahlt“. Dort steht auch, was in die Registrierkasse getippt wird.
  - **Klären:** Passt das zum Ablauf an der Kasse?
- **Reservieren.** Am Handy „Tisch reservieren“: Tag, Uhrzeit, Personen. Die Demo zeigt die nächsten 6 Tage mit den Zeiten von GloriaFood (Mo–Fr 11:00–20:30, So 11:00–16:00), frühestens 30 Minuten im Voraus. Samstage und Feiertage sind ausgegraut.
  - **Klären:** Stimmen die Zeiten? Wie weit im Voraus soll man reservieren können?
- **Funktionsliste.** „Auch an das ist gedacht“ unter der Demo.
  - **Klären:** Was muss am ersten Tag dabei sein? Vor allem Mittagskarte, Vorbestellen, Online-Zahlung, „Ausverkauft“ und Englisch.

## 3. Tablet-Check

Die wichtigste technische Frage: Kann Lisas Tablet direkt aus dem Browser auf ihren Epson drucken?

- **Ja (Plan A):** Das Bestellsystem ist eine Website, die am Tablet in Chrome läuft und per Bluetooth druckt. Es muss nichts installiert werden.
- **Nein (Plan B):** Eine kleine App fürs Tablet, oder der Epson kommt per Kabel ins Netzwerk, falls er einen LAN-Anschluss hat. Das ist mehr Aufwand und gehört ins Angebot.

Lisa macht den Check selbst am Tablet, wir schauen zu. Die Seite installiert nichts, speichert nichts und schickt nichts an uns.

Vorher:

- GloriaFood-App ganz schließen, auch aus den zuletzt benutzten Apps wischen. Ein Bluetooth-Drucker spricht immer nur mit einer App.
- Die Seite in **Google Chrome** öffnen, nicht im Samsung-Browser
- Lautstärke hoch

Die vier Punkte:

1. **Gerät und Browser.** Die Seite liest System, Browser mit Version, Modell und Bildschirmgröße. Dann prüft sie, ob Chrome „Web Serial“ kann: die Schnittstelle, über die eine Website mit einem Bluetooth-Drucker spricht. Auf Android geht das ab Chrome 138.
   - Mögliche Ergebnisse: „Passt“, „Chrome ist zu alt“ (im Play Store aktualisieren, Seite neu laden), „Bitte diese Seite in Google Chrome öffnen“, „iPad oder iPhone“ (dann Plan B)
   - **Klärt:** Plan A oder Plan B, dazu Tablet-Modell und Android-Version
2. **Ton bei neuer Bestellung.** Spielt dreimal einen Doppelpiepser, so wie später bei jeder neuen Bestellung. Lisa tippt „Gut gehört“ oder „Zu leise“.
   - **Klärt:** Hört man das Tablet in der Küche, auch bei laufender Dunstabzugshaube? Sonst kommt ein kleiner Lautsprecher dazu.
3. **Bildschirm bleibt an.** Die Seite bittet Chrome, den Bildschirm nicht abzuschalten (Wake Lock).
   - **Klärt:** Schläft das Tablet ein, während Bestellungen kommen? Geht es nicht, in den Tablet-Einstellungen den Bildschirm-Timeout auf das Maximum stellen.
4. **Probedruck auf dem Epson.** Chrome zeigt ein Fenster mit den gekoppelten Bluetooth-Geräten, Lisa tippt den Epson an. Die Seite verbindet sich, fragt den Drucker nach Hersteller, Modell und Papierstand und druckt den Probebon. Danach fragt sie: „Ist ein Bon herausgekommen?“
   - Mögliche Ergebnisse: Name des Druckers, Verbindung per Bluetooth, Papier „ok“, „fast leer“, „leer“ oder „keine Antwort“
   - **Klärt:** Klappt die Verbindung überhaupt? Welches Modell genau, damit wir für die Testwoche dasselbe kaufen? Meldet er den Papierstand, damit das Tablet vor leerem Papier warnen kann?

### Den Probebon lesen

Bon fotografieren, darauf sehen wir alles:

| Auf dem Bon | Passt, wenn | Sonst |
| --- | --- | --- |
| „#1041“ groß | groß und fett gedruckt | Bestellnummer anders hervorheben |
| Drucker, Papier, Tablet | dieselben Angaben wie im Ergebnis | – |
| Zeichen-Test: `äöü ÄÖÜ ß € é è à ç ñ` und `„Größe“ – Soße 12,50 €` | alle Zeichen richtig | Falscher Zeichensatz, den stellen wir um |
| Breiten-Test: Linien mit 32, 42 und 48 Zeichen, jede endet mit `\|` | Die längste Linie, die noch in einer Zeile mit `\|` endet, ist die Breite. 48 oder 42 heißt 80-mm-Papier, 32 heißt 58 mm. | Bricht schon die 32er-Linie um: Foto schicken |
| „!! Notiz weiß auf schwarz“ | weiße Schrift auf schwarzem Balken | Notizen anders hervorheben |
| „Kleine Schrift für Hinweise“ | lesbar | Hinweise in normaler Schrift |
| Ende | Bon wird abgeschnitten | Drucker hat keinen Abschneider, auch gut |

### Ergebnis schicken

Unten auf der Seite steht das Ergebnis als Text. „Ergebnis kopieren“ oder „Teilen …“, dann in die WhatsApp-Gruppe, zusammen mit dem Foto vom Bon.
Danach GloriaFood wieder öffnen und dort einen Testdruck machen, damit die nächste Bestellung wie gewohnt druckt.

### Wenn etwas hakt

| Problem | Was tun |
| --- | --- |
| Der Epson ist im Fenster nicht zu sehen | In den Bluetooth-Einstellungen des Tablets koppeln. Ist er gekoppelt: GloriaFood ganz schließen, nochmal versuchen. |
| „Verbindung zum Drucker klappt nicht“ | Ist die GloriaFood-App noch offen? Drucker aus und wieder ein. |
| Probebon geschickt, aber nichts kommt | Papier drin, Deckel zu? Dann „Nein“ antippen. Auch das ist ein Ergebnis. |
| „Papier: keine Antwort“ | Bei manchen Modellen normal. Ob gedruckt wird, zeigt der Bon. |

## 4. Küche und Bar (optional)

Nur mit Lisas OK und wenn in der Küche gerade nichts los ist.

**So funktioniert es:** Die Metapace in Küche und Bar hängen im Netzwerk und nehmen Druckaufträge auf Port 9100 an. Der Laptop kommt ins selbe WLAN, und das Bon-Labor schickt einen Testbon direkt an ihre IP-Adressen:

```sh
cd printer-lab
DRUCKER_KUECHE=192.168.x.x:9100 DRUCKER_BAR=192.168.x.y:9100 npm run testbon
```

- Die IP-Adresse steht auf dem Selbsttest-Bon des Druckers. Meist druckt er ihn, wenn man beim Einschalten die Vorschub-Taste gedrückt hält.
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

**Karte**

- [ ] Einlagen, Extras und Aufpreise: Stimmt, was in der Demo steht?
- [ ] Allergene mit der Küche durchgehen ([Liste](README.md#was-wir-am-2412-herausgefunden-haben)), auch die Getränke
- [ ] Mittags- und Abendkarte: Ab wann gilt welche?
- [ ] „Ausverkauft“: Wie oft, und wer schaltet es?
- [ ] Vorbestellen und Sushi-Platten mit 24 Stunden Vorlauf: Wie läuft das heute?
- [ ] Sushi-Karte mit Preisen (auf der Website noch Platzhalter)
- [ ] Wein und Cocktails weiter online verkaufen? Dann braucht es den Altershinweis und einen Ausweis bei der Abholung.

**Reservierung**

- [ ] Jede Anfrage selbst bestätigen, oder automatisch, solange Platz ist?
- [ ] Bis wie viele Personen online? (Demo: 8) Größere Gruppen nur per Telefon?
- [ ] Wie weit im Voraus, wie kurzfristig? (Demo: 6 Tage, frühestens 30 Minuten vorher)
- [ ] Wie viele Plätze gibt es? Vergibt Lisa feste Tische?

**Zahlung und Kosten**

- [ ] Wie viele Gäste zahlen heute online? Muss Online-Zahlung zum Start dabei sein?
- [ ] Was zahlt Lisa heute für GloriaFood und die Online-Zahlung?
- [ ] Der Partner aus der GloriaFood-Fußzeile (ordersolutions.at): Gibt es einen Vertrag oder eine Kündigungsfrist?

**Technik** (das meiste klärt der Tablet-Check)

- [ ] Tablet: Modell und Android-Version
- [ ] Epson: Foto vom Typenschild. Hat er einen Netzwerkanschluss?
- [ ] Kassensystem: Hersteller. Wie kommen die Bons heute in Küche und Bar?
- [ ] WLAN: Sind Tablet und Metapace im selben Netz? Ist es ein Gäste-WLAN?
- [ ] Wer hat den Zugang zur Domain godctower.com und zum Postfach info@godctower.com?

**Gäste**

- [ ] Bestellseite auch auf Englisch?
- [ ] Reicht die Bestätigung per E-Mail, oder auch per SMS?

**Nach dem Termin**

- [ ] Tablet-Check-Ergebnis und Foto vom Probebon in die WhatsApp-Gruppe
- [ ] Fotos: Typenschild Epson, Kassensystem, ein echter GloriaFood-Bon (klein und groß, mit Notiz, Gästedaten abgedeckt), Selbsttest der Metapace. Nicht ins Repo legen, es ist öffentlich.
- [ ] Antworten notieren, dann das Angebot

## Fragen, die Lisa stellen könnte

Die Antworten beschreiben das geplante System, nicht die Demo.

- **Brauche ich neue Geräte?** Nein, wenn der Tablet-Check passt: Tablet und Epson bleiben. Für die Testwoche bringen wir einen eigenen Epson mit, weil ein Bluetooth-Drucker immer nur mit einem Gerät verbunden ist.
- **Was ist, wenn das Internet weg ist?** Die Bestellungen liegen am Server und kommen, sobald das Tablet wieder online ist. Antwortet niemand, sagt das System nach 5 Minuten ab, damit kein Gast umsonst kommt.
- **Und wenn bei euch etwas schiefgeht?** Bis 30. April bleibt GloriaFood der Rückweg: Schalter um, und die Website zeigt wieder die alten Knöpfe. Das steht im [Notfallplan](notfallplan.md).
- **Muss ich bei Problemen lange erklären?** Nein. „Problem melden“ am Tablet oder eine Nachricht in die WhatsApp-Gruppe.
- **Können meine Gäste weiter online zahlen?** Ist geplant, in der Demo aber noch nicht drin. Dafür braucht es ein Konto bei einem Zahlungsanbieter auf ihre Firma.
- **Was muss ich rechtlich tun?** Die Pflichten sind eingeplant: „Zahlungspflichtig bestellen“, Allergene vor dem Bestellen, Preise inklusive USt, Datenschutz. Bestellbedingungen, Datenschutztext und den Vertrag zur Auftragsverarbeitung bereiten wir vor. Prüfen lassen sollte sie Lisa, z. B. bei der Wirtschaftskammer ([Entwurf](recht-entwurf.md)).
- **Was passiert mit meinen Daten bei GloriaFood?** Umsatz- und Bestellberichte exportieren wir vor dem Abschalten. Gästedaten übernehmen wir nur, wenn die Gäste dem Newsletter zugestimmt haben.
- **Was kostet das?** Kommt mit dem Angebot, sobald klar ist, was am ersten Tag dabei sein muss.

## Was die Demo nicht ist

- Kein echtes System. Es geht keine Bestellung, keine E-Mail und kein Bon hinaus. Den einzigen echten Druck macht der Tablet-Check.
- Nicht drin: Mittagskarte mit Zeitfenstern, Vorbestellen, Online-Zahlung, „Ausverkauft“, Englisch, Gutscheine, Wein und Cocktails. Die Demo hat nur die Abendkarte und ein paar Getränke.
- Extras und Aufpreise sind angenommen. Die Allergene kommen aus `menu-data.ts` und sind noch nicht geprüft.

Was wir für jedes Versprechen der Demo wirklich bauen müssen, steht in der [README](README.md#was-die-demo-verspricht-und-was-wir-dafür-bauen-müssen).
