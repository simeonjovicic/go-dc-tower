# Online-Bestellung für ra'mien go

Ziel: GloriaFood (Bestellen und Tischreservierung) bis spätestens 30.04.2027 durch ein eigenes System von Hango ersetzen.
Stand: 25.12.2026.

> Dieses Repo ist öffentlich. Hier nichts Internes ablegen, keine Gästedaten und keine Fotos von echten Bons.

## Kurz

- Am 30.04.2027 schaltet GloriaFood ab. Danach führt jeder Bestell- und Reservierungslink ins Leere: auf der Website, bei Google, auf Instagram und auf gedruckten QR-Codes.
- Die **Demo** zeigt den ganzen Ablauf mit Lisas echter Abendkarte. Der Gast bestellt am Handy, das Tablet piept, der Epson druckt, der Gast bekommt Bescheid. Dazu kommt die Tischreservierung.
- Der **Tablet-Check** klärt in ein paar Minuten am echten Tablet, ob es direkt aus dem Browser auf den Epson drucken kann. Sein Wach-Test misst danach, ob die Seite den ganzen Termin über wach bleibt. Davon hängt ab, wie wir das System bauen.
- Zwei Funde sind sofort wichtig: der tote Bestell-Link und die Allergene (unten, Punkte 5 und 6).
- Noch nicht gebaut ist der Server für echte Bestellungen. Die Demo läuft nur im Browser.

## Reihenfolge

1. **Sofort:** Instagram-Link prüfen, Allergene mit der Küche abgleichen ([Umstiegs-Checkliste, Teil 1](umstieg-checkliste.md))
2. **Termin bei Lisa:** Demo, Tablet-Check, Fragen ([Vorführung](vorfuehrung.md))
3. **Danach:** Angebot schreiben, Zeitplan festlegen, Server bauen
4. **Testwoche und Livegang.** GloriaFood bleibt bis 30.04. der Rückweg ([Umstiegs-Checkliste, Teile 5 bis 7](umstieg-checkliste.md))

## Was es schon gibt

| Was | Wo | Wofür |
| --- | --- | --- |
| Verkaufs-Demo | `next-app/app/demo/bestellung` | Lisa zeigen, wie es laufen würde: echte Abendkarte mit Einlage, Sauce, Extras und Allergenen, Tablet, Bon, Reservierung |
| Tablet-Check | `next-app/app/demo/tablet-check` | Lisa öffnet die Seite am Tablet, und wir wissen in ein paar Minuten, ob es direkt drucken kann und ob man den Ton auch bei dunklem Bildschirm hört. Der Wach-Test (Punkt 5) misst, ob die Seite wach bleibt. |
| Geräte-Erkennung | `next-app/lib/tablet/` | Echte Android-Version, Desktop-Ansicht großer Tablets, fehlendes https, falscher Browser, 10 automatische Tests |
| Bon-Labor | `printer-lab/` ([README](../../printer-lab/README.md)) | Echte ESC/POS-Bons an drei emulierte Drucker. Der Abholbon ist wie der GloriaFood-Bon aufgebaut. 8 automatische Tests, Testbon für Küche und Bar |
| Gemeinsamer Bon-Code | `next-app/lib/bon/` | Dieselben Bytes für Prüfseite, Labor und später das echte System |
| Wach-Test-Auswertung | `next-app/lib/wach/` | Rechnet aus, ob die Seite wach geblieben ist, 13 automatische Tests |
| Vorführung | [vorfuehrung.md](vorfuehrung.md) | Ablauf beim Termin: was wir zeigen, wie es funktioniert, welche Fragen wir damit klären |
| Vor-Ort-Test | [vor-ort-test.md](vor-ort-test.md) | Technische Checkliste für den Termin im Lokal |
| GloriaFood-Ist-Stand | [gloriafood-stand-2026-12-24.md](gloriafood-stand-2026-12-24.md) | Was Lisa heute nutzt, ganze Online-Karte |
| Umstieg | [umstieg-checkliste.md](umstieg-checkliste.md) | Links, Daten, Zugänge, Testwoche, Livegang, Rückweg |
| Notfallplan | [notfallplan.md](notfallplan.md) | Eine Seite für Lisa und das Team |
| Rechtliches | [recht-entwurf.md](recht-entwurf.md) | Pflichten auf der Bestellseite, Entwürfe für Bestellbedingungen, Datenschutz und AVV |

## Starten

```sh
cd next-app
npm run dev
```

- Demo: http://localhost:3000/demo/bestellung/
- Tablet-Check: http://localhost:3000/demo/tablet-check/
- Tests: `npm test` in `next-app` (Wach-Test, Geräte-Erkennung) und in `printer-lab` (Bons)
- Ohne Internet, z. B. im Lokal: `npm run build`, dann im Ordner next-app `python3 -m http.server 3000 -d out`

Beide Seiten gibt es bisher nur lokal, godctower.com zeigt noch die alte Website.
Am Tablet geht der Tablet-Check nur, wenn die Seite über https online ist ([warum](vorfuehrung.md#vorbereitung)).

## Was wir am 24.12. herausgefunden haben

1. **Lisas Gäste können bei GloriaFood online zahlen** (Apple Pay, Google Pay, Karte im Browser), dazu bar und mit Karte bei Abholung.
   Die Demo kann nur „Zahlung bei Abholung“. Online-Zahlung gehört in die erste Version, sonst ist es für die Gäste ein Rückschritt.
2. **Die Online-Karte ist viel größer als die Abendkarte**: Reisschalen, Pasta, Salate, Wein und Cocktails, Kaffee, Gutscheine, Sushi-Platten mit 24 h Vorlauf.
   Mittag und Abend sind getrennte Gerichte mit eigenen Preisen. Wir brauchen Zeitfenster pro Kategorie und Vorlaufzeit pro Gericht.
3. **„Ausverkauft“ und „Vorbestellen“ nutzt Lisa aktiv.** Beides muss rein.
4. **GloriaFood kam über einen Partner:** Fußzeile „Unterstützt durch Martin Lee | www.ordersolutions.at“.
   Klären: Gibt es dort einen Vertrag oder eine Kündigungsfrist? Zahlt Lisa dort etwas, z. B. für die Online-Zahlung?
5. **Der Bestell-Link in `next-app/components/menu-data.ts` (`ORDER_URL`, laut Kommentar der Link in der Instagram-Bio) ist tot.**
   restaurantlogin.at zeigt „Diese Seite gibt es nicht“. Wenn der so in der Bio steht, landen Gäste gerade im Leeren.
   Der funktionierende Link steht in der [Umstiegs-Checkliste](umstieg-checkliste.md). Sofort prüfen.
6. **Allergene in `menu-data.ts` passen nicht zu GloriaFood.** Bei diesen Gerichten steht H (Schalenfrüchte), wo bei Garnelen B (Krebstiere) zu erwarten ist.
   Online bei GloriaFood steht bei denselben Gerichten B:
   - Kokos-Curry, Gebratener Eierreis, Chili & Basilikum, Kinder-Nudeln, Kinder-Eierreis: jeweils die Einlage „Garnelen“
   - Garnelen Tempura (AHCF), Chao Shou mit Garnelen (AHN)
   - Wantan Suppe (AHF), Wantansuppe mit Shrimpsnudel und Ente (AHCFL, online ABCFRL), Wantansuppe 10 Stück (AHCFL)

   Ohne jede Angabe: Edamame (Sojabohnen, also eigentlich F), Gyoza Mix (online ABFN), Grüner Salat, Mochi, Eis Mochi.
   Diese Daten zeigt auch die neue Website auf `/menu`. **Vor dem Livegang der Website mit der Küche abgleichen.** Wir haben nichts geändert, weil nur die Küche weiß, was drin ist.
7. **GloriaFood hat eine Schnittstelle für Karte und Bestellungen** ([Doku](https://github.com/GlobalFood/integration_docs)).
   Wer den GloriaFood-Zugang hat, erzeugt im Admin unter „Others“ → „3rd party integrations“ einen Schlüssel. Das dauert ein paar Minuten.
   - **„Fetch Menu“** liefert die ganze Karte als Daten: Kategorien, Größen, Extras mit Pflichtauswahl, Mindest- und Höchstzahl und Aufpreisen, Allergene und Merkmale wie scharf oder vegan.
     Damit übernehmen wir die Karte, statt sie abzutippen, und die Extras in der Demo sind keine Annahme mehr. „Ausverkauft“ und Zeitfenster stehen laut Doku nicht drin.
   - **„Push Accepted Orders“** schickt jede angenommene Bestellung an einen Server. So läuft unser System schon vor dem Umstieg mit Lisas echten Bestellungen mit, ohne dass sich für Gäste oder Team etwas ändert. Wir sehen Stoßzeiten und echte Bons, und ob der Server hält.
     Erst einschalten, wenn der AVV unterschrieben ist. Name, Telefon und E-Mail verwerfen wir beim Empfang.

## Was der echte GloriaFood-Bon zeigt

Ein Foto von einem Testbon aus GloriaFood, eine kleine Bestellung von Lisa im Juni. Das Foto liegt nicht im Repo.

- **Aufbau:** Oben drei schwarze Balken: Zahlungsart („Bargeld“), Zeit („Später“ mit Datum und Uhrzeit) und „Abholung“. Darunter „Bestelldetails“ mit zehnstelliger Nummer und drei Zeitpunkten, „Kundendaten“ mit Vorname, Nachname, E-Mail und Telefon, „Artikel“ mit der Größe und dem Aufpreis darunter, dann Zwischensumme, Umsatzsteuer und Total. Ganz unten „Bezahlt“ und „Nicht bezahlt“ zum Ankreuzen.
- **Unser Abholbon ist jetzt genauso aufgebaut**, im [Bon-Labor](../../printer-lab/README.md) und in der Demo. Anders: Abholzeit und Nummer groß, kurze Nummer, Gerichte doppelt hoch, Notizen schwarz hinterlegt, nur eine Kontaktangabe. Die Steuer lassen wir weg, den Beleg macht die Kasse.
- **GloriaFood druckt ein Bild**, mit verschiedenen Schriftgrößen, kursiver Schrift und Häkchen. Unser Bon schickt Text mit Druckbefehlen, das geht schneller und druckt schärfer. Die schwarzen Balken kommen per Invers-Druck.
- **Papier:** Auf dem Foto etwa 80 mm breit, geschätzt. Das passt zu den 48 Zeichen pro Zeile im Labor. Beim Termin mit dem Lineal bestätigen.
- **Vorbestellung:** Kurz vor 10 Uhr bestellt und angenommen, Abholung um 11. Der Bon kommt also schon beim Annehmen, über eine Stunde vor der Abholung. Bei Lisa klären, ob das reicht ([Fragenliste](vorfuehrung.md#fragen-an-lisa)).
- **Preise passen:** Gyoza vegetarisch mit 10 Stück kostet 13,20 € (8,80 € plus 4,40 € Aufpreis), wie in der Demo.

## Entscheidungen, die anstehen

- **Zeitplan.** GloriaFood endet am 30.04.2027.
  - Früh live, im Jänner oder Februar: GloriaFood bleibt bis April das Rettungsnetz. Dafür muss der Server jetzt gebaut werden, noch bevor Lisa zusagt.
  - Spät live, im März oder April: wenig Puffer, falls in der Testwoche etwas auftaucht.
- **Betreuung.** Die Demo verspricht im Abschnitt „Wenn doch etwas ist“ (`OrderDemo.tsx`): „Während der Öffnungszeiten antworten wir innerhalb von 2 Stunden. Kleine Änderungen an Karte und Preisen sind in der Betreuung enthalten.“
  Vor dem Termin festlegen, wer das abdeckt, auch als Ersatzkontakt (im [Notfallplan](notfallplan.md) noch leer). Sonst die Zusage ändern.
- **Online-Zahlung:** Anbieter wählen (Gebühren pro Zahlung, Auszahlung an Lisas Konto) und mit Lisas Steuerberatung klären, wie online bezahlte Bestellungen in die Registrierkasse kommen.
- **Wie das Tablet druckt:** entscheidet der Tablet-Check.
  - Android mit aktuellem Chrome: Druck direkt aus dem Browser (Web Serial über Bluetooth).
  - iPad oder alter Browser: kleine App fürs Tablet, oder den Epson per Kabel ins Netzwerk hängen, falls er einen LAN-Anschluss hat.
- **Küche und Bar direkt bedrucken:** geht nicht aus dem Browser, weil der Browser die Metapace im Netzwerk nicht direkt erreicht.
  Braucht eine App am Tablet oder ein kleines Gerät im Lokal, das die Bons weitergibt. Erst nach dem Start angehen.
- **Schutz vor Spaßbestellungen.** Wird erst bei Abholung bezahlt, kostet eine Bestellung, die nie jemand abholt, echtes Essen.
  Möglich: die erste Bestellung einer neuen Nummer per SMS-Code bestätigen, ab einem Betrag vorab online zahlen, Nummern am Tablet sperren, automatische Anfragen abwehren. Erst fragen, ob das bei GloriaFood vorkam.
- **Barrierefreiheit.** Online-Bestellung und Reservierung fallen unter das Barrierefreiheitsgesetz, außer die GmbH hat weniger als 10 Beschäftigte und höchstens 2 Mio. € Umsatz oder Bilanzsumme ([Rechtliches](recht-entwurf.md#5-barrierefreiheit)).
  So oder so von Anfang an barrierefrei bauen, nachrüsten ist teurer.

## Was die Demo verspricht und was wir dafür bauen müssen

Die Website wird als statische Seite exportiert (`output: 'export'` in `next-app/next.config.mjs`). Für echte Bestellungen braucht es zusätzlich einen Server.

| Die Demo zeigt | Im echten Betrieb braucht es |
| --- | --- |
| Bestellung piept sofort am Tablet | Einen Server, der Bestellungen speichert, und eine Live-Verbindung zum Tablet, die sich nach einem WLAN-Ausfall selbst wieder verbindet. Android bremst Seiten im Hintergrund, die Bestellseite muss vorne offen bleiben. Wie stark, misst der Wach-Test (Tablet-Check, Punkt 5). |
| Lauter Ton, bis jemand reagiert | Chrome spielt Ton meist erst ab, wenn jemand die Seite einmal angetippt hat. Die Tablet-Seite braucht deshalb nach jedem Neuladen einen Startknopf und gehört als App auf den Startbildschirm. |
| Bildschirm bleibt an | Wake Lock (Tablet-Check, Punkt 3), dazu „Aktiv lassen“, solange das Tablet lädt ([Tablet einrichten](umstieg-checkliste.md#6-livegang)) |
| Bon kommt sofort aus dem Epson | Web Serial über Bluetooth (Plan A) oder eine App (Plan B), je nach Tablet-Check |
| Keine Bestellung geht verloren, auch ohne WLAN | Bestellungen liegen am Server, das Tablet holt verpasste nach, Bons warten in einer Warteschlange |
| Automatische Absage nach 5 Minuten | Läuft am Server, damit sie auch greift, wenn das Tablet aus ist |
| Gast bekommt E-Mail oder SMS | E-Mail-Versand mit Absender @godctower.com (dafür Zugang zu den DNS-Einstellungen), dazu ein SMS-Anbieter |
| Hango wird automatisch informiert | Überwachung: Tablet zur Öffnungszeit offline, Druckerfehler, Bestellung unbeantwortet |
| „Problem melden“ schickt ein Bildschirmfoto mit | Status, Uhrzeit und letzte Bestellung mitzuschicken ist einfach, ein echtes Bildschirmfoto aus dem Browser nicht. Entweder ein nachgebautes Bild der Seite, oder die Zusage streichen. |
| GloriaFood mit einem Klick zurück | Der Schalter muss eine Einstellung sein, die die Website beim Laden abfragt. Sonst braucht jedes Umschalten ein neues Deployment. |
| Tablet und Epson bleiben | Stimmt nur mit Plan A. Für die Testwoche brauchen wir trotzdem einen eigenen Epson, weil ein Bluetooth-Drucker nur mit einem Gerät gleichzeitig verbunden ist. Friert Chrome im Hintergrund ein (Wach-Test), auch ein zweites Tablet: Sonst können GloriaFood und unsere Seite nicht beide piepen. |
| Bons direkt in Küche und Bar (Ausbaustufe) | Eine App am Tablet oder ein kleines Gerät im Lokal, siehe oben |
| Tagesübersicht mit Anzahl und Umsatz | Server |
| Online bezahlen (angekündigt, nicht in der Demo) | Zahlungsanbieter, Konto auf Lin & Huang GmbH, automatische Erstattung, wenn Lisa ablehnt |

Alle GloriaFood-Knöpfe laufen über `GlfButton` und `ReservationLink`, umgestellt wird also an einer Stelle.
Die Liste aller Stellen steht in der [Umstiegs-Checkliste](umstieg-checkliste.md).

## Was wir noch von Lisa und der Küche brauchen

Die ganze Fragenliste für den Termin steht in der [Vorführung](vorfuehrung.md#fragen-an-lisa). Bekommen müssen wir:

- [ ] Foto vom Typenschild des Epson, Tablet-Modell, Kassensystem, WLAN (schon gefragt)
- [ ] Tablet-Check am Tablet, mit Wach-Test (Link schicken, sobald die Seite online ist)
- [x] Foto von einem kleinen GloriaFood-Bon ([was er zeigt](#was-der-echte-gloriafood-bon-zeigt))
- [ ] Foto von einem GloriaFood-Bon einer großen Bestellung mit Notiz, Gästedaten abgedeckt: Wie sehen lange Bestellungen und Notizen aus?
- [ ] Allergene: die Liste oben mit der Küche durchgehen
- [ ] Allergene der Getränke (Bier A und Milchgetränke G sind in der Demo eingetragen, der Rest fehlt)
- [ ] Schlüssel für die GloriaFood-Schnittstelle („Fetch Menu“, Punkt 7 oben). Dann kommen die Extras zu jedem Gericht von dort, in der Demo sind sie eine Annahme (`next-app/components/order-menu.ts`).
- [ ] Welche Namen die Küche und die Kasse für die Gerichte verwenden, damit der Bon zur Kasse passt
- [ ] Sushi-Karte mit Preisen (auf der Website noch Platzhalter)
- [ ] Was Lisa heute für GloriaFood, den Partner und die Online-Zahlung zahlt
- [ ] Englische Bestellseite gewünscht? Im DC Tower arbeiten viele internationale Büros.
- [ ] Gab es bei GloriaFood Spaßbestellungen, die nie abgeholt wurden?
- [ ] Wie viele Beschäftigte hat die GmbH? (Barrierefreiheitsgesetz)
