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

## 4. Zugänge und Konten (Lisa oder Lee fragen)

- [ ] Domain godctower.com: Wer hat den Zugang zu den DNS-Einstellungen? Nötig, damit Bestätigungsmails von @godctower.com nicht im Spam landen.
- [ ] Postfach info@godctower.com: Wer liest es? Dort landen Antworten von Gästen auf Bestätigungsmails.
- [ ] Online-Zahlung: Konto beim Zahlungsanbieter auf Lisas Firma (Lin & Huang GmbH), Auszahlung auf Lisas Konto
- [ ] SMS-Versand, falls Gäste nur eine Telefonnummer angeben
- [ ] Hosting und Datenbank: auf wessen Namen? In der EU.
- [ ] Auftragsverarbeitungsvertrag zwischen Lin & Huang GmbH und Hango (siehe [recht-entwurf.md](recht-entwurf.md))

## 5. Testwoche

- [ ] Eigener Epson für unser System. Ein Bluetooth-Drucker spricht nur mit einem Gerät gleichzeitig, der von Lisa bleibt bei GloriaFood.
- [ ] Testbestellungen drucken „TEST · NICHT KOCHEN“ (im Labor: `npm run testbon`)
- [ ] Ablauf aus [vor-ort-test.md](vor-ort-test.md) einmal komplett durchspielen
- [ ] Eine Woche echte Bestellungen von Freunden, Hango-Team und Stammgästen, GloriaFood läuft parallel weiter
- [ ] Lisa und das Team kennen den [Notfallplan](notfallplan.md)

## 6. Livegang

- [ ] Ruhiger Tag, nicht Freitag, nicht vor einem Feiertag. Am besten Dienstag früh vor Öffnung.
- [ ] Website-Knöpfe auf das neue System umstellen
- [ ] Links außerhalb der Website umstellen (Liste oben)
- [ ] GloriaFood nicht löschen: Bestellungen dort pausieren, Konto bleibt als Rückweg bis 30.04.
- [ ] Gäste informieren: Instagram-Post und Story, Aushang an der Kasse („Jetzt direkt bei uns bestellen“)
- [ ] Erste Mittagszeit live mit dabei sein, vor Ort oder am Telefon

## 7. Rückweg, falls etwas schiefgeht (bis 30.04.)

1. Schalter auf „GloriaFood“ (Website zeigt wieder die alten Knöpfe)
2. GloriaFood-App am Tablet öffnen, Drucker dort wieder verbinden
3. Hango Bescheid geben

Nach dem 30.04. gibt es keinen Rückweg mehr. Bis dahin muss das neue System einige Wochen ohne Probleme gelaufen sein.
