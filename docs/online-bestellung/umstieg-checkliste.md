# Umstieg von GloriaFood: Checkliste

Reihenfolge von oben nach unten. Was erledigt ist, abhaken.

## 1. Sofort (kostet nichts, schützt vor Ärger)

- [ ] Instagram-Bio prüfen. Wenn dort der restaurantlogin.at-Link aus `menu-data.ts` (`ORDER_URL`) steht: Der ist tot. Ersetzen durch
      https://www.foodbooking.com/ordering/restaurant/menu?restaurant_uid=548b70b8-d40c-4821-9093-68a955a5afb5
- [ ] Allergene in `menu-data.ts` mit der Küche abgleichen (Liste in der [README](README.md)), bevor die neue Website live geht
- [ ] GloriaFood-Karte gesichert: [gloriafood-stand-2026-12-24.md](gloriafood-stand-2026-12-24.md)

## 2. Alle Stellen, die heute auf GloriaFood zeigen

Ab 1. Mai 2027 ist jede davon tot.

**Auf der Website** (alles läuft über zwei Komponenten, also an einer Stelle umstellbar):
- `next-app/components/site-data.ts`: `GLORIAFOOD` (IDs, Skript, Reservierungs-Link)
- `next-app/components/GloriaFood.tsx`: `GlfButton`, lädt das GloriaFood-Skript
- `next-app/components/ReservationLink.tsx`: Reservieren-Link
- Knöpfe: `app/menu/page.tsx:25`, `components/MenuExplorer.tsx:205`, `components/SiteHeader.tsx:98` und `:111`,
  `components/HighClassHome.tsx` (Zeilen 148, 155, 156, 467, 482, 512, 600, 632)
- `next-app/app/datenschutz/page.tsx:31`: nennt GloriaFood als Auftragsverarbeiter
- `next-app/components/menu-data.ts:299`: `ORDER_URL` (toter Link, siehe oben)

**Außerhalb der Website:**
- [ ] Google-Unternehmensprofil: Links für „Bestellen“ und „Reservieren“
- [ ] Instagram-Bio und Story-Highlights
- [ ] Facebook-Seite: Button „Jetzt bestellen“ oder „Reservieren“
- [ ] Gedruckte QR-Codes: Flyer, Sackerl-Aufkleber, Tischaufsteller, Aushänge im DC Tower
- [ ] Partnerseiten und Verzeichnisse: DC-Tower-Mieterinfos, Falstaff, Tripadvisor, Bürokantinen-Listen
- [ ] E-Mail-Signaturen, Speisekarten-PDFs mit Link

## 3. Daten sichern, bevor GloriaFood abschaltet

- [ ] Umsatz- und Bestellberichte exportieren (für Lisas Buchhaltung und für unsere Planung: Bestellungen pro Tag, Stoßzeiten)
- [ ] Kundenliste nur, wenn die Gäste dem Newsletter zugestimmt haben. Ohne Zustimmung nicht übernehmen.
- [ ] Karte und Einstellungen (ist mit dem Stand vom 24.12. schon erledigt, kurz vor dem Umstieg noch einmal abgleichen)
- [ ] Karte über die GloriaFood-Schnittstelle übernehmen („Fetch Menu“, [README](README.md#was-wir-am-2412-herausgefunden-haben), Punkt 7): Größen, Extras, Aufpreise und Allergene, statt abzutippen

## 4. Zugänge und Konten (Lisa oder Lee fragen)

- [ ] Domain godctower.com: Wer hat den Zugang zu den DNS-Einstellungen? Nötig, damit Bestätigungsmails von @godctower.com nicht im Spam landen.
- [ ] Postfach info@godctower.com: Wer liest es? Dort landen Antworten von Gästen auf Bestätigungsmails.
- [ ] Online-Zahlung: Konto beim Zahlungsanbieter auf Lisas Firma (Lin & Huang GmbH), Auszahlung auf Lisas Konto
- [ ] SMS-Versand, falls Gäste nur eine Telefonnummer angeben
- [ ] Hosting und Datenbank: auf wessen Namen? In der EU.
- [ ] Auftragsverarbeitungsvertrag zwischen Lin & Huang GmbH und Hango (siehe [recht-entwurf.md](recht-entwurf.md))
- [ ] GloriaFood-Admin: Schlüssel für „Fetch Menu“ erzeugen, später für „Push Accepted Orders“ (erst nach dem AVV)

## 5. Testwoche

- [ ] Eigener Epson für unser System. Ein Bluetooth-Drucker spricht nur mit einem Gerät gleichzeitig, der von Lisa bleibt bei GloriaFood.
- [ ] Zweites Tablet, falls der Wach-Test zeigt, dass Chrome im Hintergrund einfriert. Sonst können GloriaFood und unsere Seite auf einem Tablet nicht beide piepen.
- [ ] Schon vor der Testwoche möglich: Parallelbetrieb. GloriaFood schickt jede angenommene Bestellung auch an unseren Server („Push Accepted Orders“), wir drucken sie bei uns mit. Erst nach dem AVV, Gästedaten verwerfen wir beim Empfang.
- [ ] Testbestellungen drucken „TEST · NICHT KOCHEN“ (im Labor: `npm run testbon`)
- [ ] Mit dem echten System die Ausfälle aus [vor-ort-test.md](vor-ort-test.md#4-ausfälle-durchspielen-15-minuten) durchspielen, auch die Punkte mit „Testwoche“
- [ ] Eine Woche echte Bestellungen von Freunden, Hango-Team und Stammgästen, GloriaFood läuft parallel weiter
- [ ] Lisa und das Team kennen den [Notfallplan](notfallplan.md)

## 6. Livegang

**Am Tag davor: Tablet einrichten** (Plan A, mit Lisas OK). Die Menüs heißen je nach Hersteller etwas anders.

- [ ] Bestellseite in Chrome öffnen, Menü ⋮ → „Zum Startbildschirm hinzufügen“. Sie startet dann wie eine App ohne Adressleiste, und Chrome lässt den Ton dort meist ohne Antippen zu.
- [ ] Einstellungen → Apps → Chrome → Akku: „Nicht eingeschränkt“. Bei Samsung zusätzlich in den Akku-Einstellungen nachsehen, dass Chrome nicht bei den schlafenden Apps steht.
- [ ] Bildschirm an, solange das Tablet lädt: Entwickleroptionen → „Aktiv lassen“. Die Entwickleroptionen erscheinen nach 7-mal Tippen auf „Build-Nummer“ (Einstellungen → Tablet-Info).
- [ ] „App fixieren“ einschalten (unter Sicherheit) und die Bestellseite fixieren, damit sie niemand aus Versehen wegwischt. Lösen: Zurück und Übersicht gleichzeitig gedrückt halten, bei Gestensteuerung nach oben wischen und halten. Erst fixieren, wenn GloriaFood an diesem Tablet nicht mehr gebraucht wird.
- [ ] Medienlautstärke ganz hoch, „Nicht stören“ aus. Die Seite piept über die Medienlautstärke, nicht über den Klingelton.
- [ ] Am Ladegerät den Wach-Test über Nacht laufen lassen und morgens das Ergebnis ansehen

**Am Tag selbst**

- [ ] Ruhiger Tag, nicht Freitag, nicht vor einem Feiertag. Am besten Dienstag früh vor Öffnung.
- [ ] Website-Knöpfe auf das neue System umstellen
- [ ] Links außerhalb der Website umstellen (Liste oben)
- [ ] GloriaFood nicht löschen: Bestellungen dort pausieren, Konto bleibt als Rückweg bis 30.04.
- [ ] Gäste informieren: Instagram-Post und Story, Aushang an der Kasse („Jetzt direkt bei uns bestellen“)
- [ ] Erste Mittagszeit live mit dabei sein, vor Ort oder am Telefon

## 7. Rückweg, falls etwas schiefgeht (bis 30.04.)

1. Schalter auf „GloriaFood“ (Website zeigt wieder die alten Knöpfe)
2. Fixierung der Bestellseite lösen (Zurück und Übersicht gleichzeitig gedrückt halten), dann die GloriaFood-App öffnen und den Drucker dort wieder verbinden
3. Hango Bescheid geben

Nach dem 30.04. gibt es keinen Rückweg mehr. Bis dahin muss das neue System einige Wochen ohne Probleme gelaufen sein.
