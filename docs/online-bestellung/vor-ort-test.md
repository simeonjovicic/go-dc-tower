# Vor-Ort-Test im Lokal

Etwa eine Stunde, vor der Öffnung oder am Nachmittag, wenn wenig los ist. Ziel: Nach dem Termin wissen wir, wie das Tablet druckt, ob Küche und Bar erreichbar sind und was im Betrieb schiefgehen kann.

## Mitnehmen

- Laptop mit dem Repo, Bon-Labor installiert (`cd printer-lab && npm install`)
- Unseren eigenen Epson, falls schon gekauft, plus eine Rolle Papier
- Handy mit Hotspot, falls das WLAN im Lokal nicht mitspielt
- Lineal für die Papierbreite

## 1. Bestandsaufnahme (10 Minuten)

- [ ] Typenschild des Epson fotografieren: Modell und Anschlüsse. Hat er einen Netzwerkanschluss (LAN)?
- [ ] Papierbreite messen: 58 oder 80 mm
- [ ] Kassensystem: Hersteller und Name. Wie kommen die Bons heute in Küche und Bar?
- [ ] Metapace in Küche und Bar: Modell, IP-Adresse. Der Selbsttest (meist Vorschub-Taste beim Einschalten gedrückt halten) druckt die Einstellungen samt IP.
- [ ] WLAN: In welchem Netz ist das Tablet? Ist es ein Gäste-WLAN, in dem sich Geräte nicht sehen? Sind die Metapace im selben Netz?
- [ ] Hängt das Tablet am Ladegerät? Gibt es Strom für einen zweiten Drucker?

## 2. Tablet-Check (10 Minuten)

- [ ] GloriaFood-App ganz schließen
- [ ] Tablet-Check in Chrome öffnen (der Link muss https sein), alle vier Punkte durchgehen.
      Was jeder Punkt prüft und wie man den Probebon liest: [vorfuehrung.md](vorfuehrung.md#3-tablet-check)
- [ ] Probebon fotografieren. Daran sehen wir Umlaute, €-Zeichen und die Breite: Welche Linie endet in derselben Zeile mit „|“?
- [ ] Ergebnis kopieren und in die WhatsApp-Gruppe
- [ ] GloriaFood wieder öffnen und dort einen Testdruck machen

## 3. Küche und Bar (10 Minuten, nur mit Lisas OK)

Laptop ins selbe WLAN wie die Metapace, dann im Bon-Labor:

```sh
DRUCKER_KUECHE=192.168.x.x:9100 DRUCKER_BAR=192.168.x.y:9100 npm run testbon
```

Der Bon sagt oben und unten „TEST · NICHT KOCHEN“.
Der Epson-Teil geht an den Emulator am Laptop. Läuft der nicht, meldet das Labor nach etwa 20 Sekunden einen Fehler für den Epson. Küche und Bar drucken trotzdem.

- [ ] Kommt der Bon in Küche und Bar? Umlaute und € richtig? 42 Zeichen pro Zeile?
- [ ] Weiß-auf-schwarz-Notiz lesbar? Wird abgeschnitten?
- [ ] Gleichzeitig an der Kasse einen Bon in die Küche schicken: Kommen beide?

## 4. Ausfälle durchspielen (15 Minuten)

- [ ] Drucker aus, Testbestellung, Drucker wieder an: Kommt der Bon nach?
- [ ] Papier raus: Was zeigt der Tablet-Check beim Papierstatus?
- [ ] WLAN am Tablet aus und wieder an
- [ ] Bildschirm aus: Hört man den Alarm trotzdem?
- [ ] Tablet neu starten: Was muss man tun, damit alles wieder läuft? Für den Notfallplan aufschreiben.

## 5. Ton und Platz (5 Minuten)

- [ ] Alarm bei laufender Dunstabzugshaube hörbar?
- [ ] Sieht man das Tablet von der Kasse und vom Pass aus?

## 6. Mit Lisa und dem Team (10 Minuten)

- [ ] Echten Bon ansehen: Was nervt im Stress? Was muss größer sein?
- [ ] Wer nimmt Bestellungen an? In welcher Sprache soll das Tablet sein?
- [ ] Wie wird eine Online-Bestellung heute in die Kasse getippt? Namen der Gerichte in der Kasse fotografieren, damit der Bon dieselben Namen benutzt.
- [ ] Allergen-Liste aus der README mit der Küche durchgehen

Fotos und Notizen danach privat ablegen, nicht in diesem Repo: Es ist öffentlich. Auf Bon-Fotos Gästedaten abdecken.
