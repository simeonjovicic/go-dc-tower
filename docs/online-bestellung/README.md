# Online-Bestellung für ra'mien go

Ziel: GloriaFood (Bestellen und Tischreservierung) bis spätestens 30.04.2027 durch ein eigenes System von Hango ersetzen.
Stand: 24.12.2026.

> Dieses Repo ist öffentlich. Hier nichts Internes ablegen, keine Gästedaten und keine Fotos von echten Bons.

## Kurz

- Am 30.04.2027 schaltet GloriaFood ab. Danach führt jeder Bestell- und Reservierungslink ins Leere: auf der Website, bei Google, auf Instagram und auf gedruckten QR-Codes.
- Die **Demo** zeigt den ganzen Ablauf mit Lisas echter Abendkarte. Der Gast bestellt am Handy, das Tablet piept, der Epson druckt, der Gast bekommt Bescheid. Dazu kommt die Tischreservierung.
- Der **Tablet-Check** klärt in zwei Minuten am echten Tablet, ob es direkt aus dem Browser auf den Epson drucken kann. Davon hängt ab, wie wir das System bauen.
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
| Tablet-Check | `next-app/app/demo/tablet-check` | Lisa öffnet die Seite am Tablet, und wir wissen in zwei Minuten, ob es direkt drucken kann |
| Bon-Labor | `printer-lab/` ([README](../../printer-lab/README.md)) | Echte ESC/POS-Bons an drei emulierte Drucker, 7 automatische Tests, Testbon für Küche und Bar |
| Gemeinsamer Bon-Code | `next-app/lib/bon/` | Dieselben Bytes für Prüfseite, Labor und später das echte System |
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

## Was die Demo verspricht und was wir dafür bauen müssen

Die Website wird als statische Seite exportiert (`output: 'export'` in `next-app/next.config.mjs`). Für echte Bestellungen braucht es zusätzlich einen Server.

| Die Demo zeigt | Im echten Betrieb braucht es |
| --- | --- |
| Bestellung piept sofort am Tablet | Einen Server, der Bestellungen speichert, und eine Live-Verbindung zum Tablet, die sich nach einem WLAN-Ausfall selbst wieder verbindet. Android bremst Seiten im Hintergrund, die Bestellseite muss vorne offen bleiben. |
| Lauter Ton, bis jemand reagiert | Chrome spielt Ton meist erst ab, wenn jemand die Seite einmal angetippt hat. Die Tablet-Seite braucht deshalb nach jedem Neuladen einen Startknopf und gehört als App auf den Startbildschirm. |
| Bildschirm bleibt an | Wake Lock (Tablet-Check, Punkt 3), sonst den Bildschirm-Timeout in den Einstellungen hochsetzen |
| Bon kommt sofort aus dem Epson | Web Serial über Bluetooth (Plan A) oder eine App (Plan B), je nach Tablet-Check |
| Keine Bestellung geht verloren, auch ohne WLAN | Bestellungen liegen am Server, das Tablet holt verpasste nach, Bons warten in einer Warteschlange |
| Automatische Absage nach 5 Minuten | Läuft am Server, damit sie auch greift, wenn das Tablet aus ist |
| Gast bekommt E-Mail oder SMS | E-Mail-Versand mit Absender @godctower.com (dafür Zugang zu den DNS-Einstellungen), dazu ein SMS-Anbieter |
| Hango wird automatisch informiert | Überwachung: Tablet zur Öffnungszeit offline, Druckerfehler, Bestellung unbeantwortet |
| „Problem melden“ schickt ein Bildschirmfoto mit | Status, Uhrzeit und letzte Bestellung mitzuschicken ist einfach, ein echtes Bildschirmfoto aus dem Browser nicht. Entweder ein nachgebautes Bild der Seite, oder die Zusage streichen. |
| GloriaFood mit einem Klick zurück | Der Schalter muss eine Einstellung sein, die die Website beim Laden abfragt. Sonst braucht jedes Umschalten ein neues Deployment. |
| Tablet und Epson bleiben | Stimmt nur mit Plan A. Für die Testwoche brauchen wir trotzdem einen eigenen Epson, weil ein Bluetooth-Drucker nur mit einem Gerät gleichzeitig verbunden ist. |
| Bons direkt in Küche und Bar (Ausbaustufe) | Eine App am Tablet oder ein kleines Gerät im Lokal, siehe oben |
| Tagesübersicht mit Anzahl und Umsatz | Server |
| Online bezahlen (angekündigt, nicht in der Demo) | Zahlungsanbieter, Konto auf Lin & Huang GmbH, automatische Erstattung, wenn Lisa ablehnt |

Alle GloriaFood-Knöpfe laufen über `GlfButton` und `ReservationLink`, umgestellt wird also an einer Stelle.
Die Liste aller Stellen steht in der [Umstiegs-Checkliste](umstieg-checkliste.md).

## Was wir noch von Lisa und der Küche brauchen

Die ganze Fragenliste für den Termin steht in der [Vorführung](vorfuehrung.md#fragen-an-lisa). Bekommen müssen wir:

- [ ] Foto vom Typenschild des Epson, Tablet-Modell, Kassensystem, WLAN (schon gefragt)
- [ ] Tablet-Check am Tablet (Link schicken, sobald die Seite online ist)
- [ ] Foto von einem echten GloriaFood-Bon (kleine und große Bestellung, mit Notiz), Gästedaten abgedeckt
- [ ] Allergene: die Liste oben mit der Küche durchgehen
- [ ] Allergene der Getränke (Bier A und Milchgetränke G sind in der Demo eingetragen, der Rest fehlt)
- [ ] Welche Extras zu welchen Gerichten passen (in der Demo eine Annahme, siehe `next-app/components/order-menu.ts`)
- [ ] Welche Namen die Küche und die Kasse für die Gerichte verwenden, damit der Bon zur Kasse passt
- [ ] Sushi-Karte mit Preisen (auf der Website noch Platzhalter)
- [ ] Was Lisa heute für GloriaFood, den Partner und die Online-Zahlung zahlt
- [ ] Englische Bestellseite gewünscht? Im DC Tower arbeiten viele internationale Büros.
