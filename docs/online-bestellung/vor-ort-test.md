# Vor-Ort-Test im Lokal

Die technische Checkliste für den Termin der [Vorführung](vorfuehrung.md). Ziel: Nach dem Termin wissen wir, wie das Tablet druckt, ob Küche und Bar erreichbar sind und was im Betrieb schiefgehen kann.

Die Abschnitte laufen in der Vorführung mit: 1 und 5 nebenbei, 2 beim Tablet-Check, 3 bei Küche und Bar, 6 bei den Fragen, 7 zum Schluss. Von Abschnitt 4 gehen beim Termin nur die Punkte ohne „Testwoche“. Den Rest spielen wir in der Testwoche mit dem echten System durch ([Umstiegs-Checkliste](umstieg-checkliste.md#5-testwoche)).

## Mitnehmen

- Laptop mit dem Repo, Bon-Labor installiert (`cd printer-lab && npm install`)
- Unser Android-Handy mit Chrome. Spielt Lisas Tablet nicht mit, testen wir den Epson damit ([wie](vorfuehrung.md#2-tablet-check)).
- Unseren eigenen Epson, falls schon gekauft, plus eine Rolle Papier
- Handy mit Hotspot, falls das WLAN im Lokal nicht mitspielt
- Lineal für die Papierbreite

## 1. Bestandsaufnahme (10 Minuten)

- [ ] Typenschild des Epson fotografieren: Modell und Anschlüsse. Hat er einen Netzwerkanschluss (LAN)?
- [ ] Papierbreite messen: 58 oder 80 mm. Auf dem Foto vom GloriaFood-Bon sieht es nach 80 mm aus.
- [ ] Kassensystem: Hersteller und Name. Wie kommen die Bons heute in Küche und Bar?
- [ ] Metapace in Küche und Bar: Modell, IP-Adresse. Der Selbsttest (meist Vorschub-Taste beim Einschalten gedrückt halten) druckt die Einstellungen samt IP.
- [ ] WLAN: In welchem Netz ist das Tablet? Ist es ein Gäste-WLAN, in dem sich Geräte nicht sehen? Sind die Metapace im selben Netz?
- [ ] Hängt das Tablet am Ladegerät? Gibt es Strom für einen zweiten Drucker?
- [ ] Akku-Einstellung von Chrome ansehen (Einstellungen → Apps → Chrome → Akku): „Optimiert“ oder „Nicht eingeschränkt“? Nur ansehen, umgestellt wird erst beim Einrichten.

## 2. Tablet-Check (10 Minuten)

- [ ] Wach-Test schon im Einstieg gestartet? Sonst jetzt bei Punkt 5 starten.
- [ ] Offene GloriaFood-Bestellungen abarbeiten, GloriaFood wenn möglich für 30 Minuten pausieren, dann die App ganz schließen
- [ ] Tablet-Check in der Chrome-App öffnen (der Link muss https sein), Punkte 1 bis 4 durchgehen, bei Punkt 2 auch „Ton in 30 Sekunden“.
      Was jeder Punkt prüft und wie man Probebon und Wach-Test liest: [vorfuehrung.md](vorfuehrung.md#2-tablet-check)
- [ ] Probebon fotografieren. Daran sehen wir Umlaute, €-Zeichen und die Breite: Welche Linie endet in derselben Zeile mit „|“?
- [ ] Ergebnis kopieren und in die WhatsApp-Gruppe
- [ ] GloriaFood wieder öffnen, die Pause aufheben und dort einen Testdruck machen. Der Wach-Test läuft in Chrome weiter, das Tablet ganz normal weiter benutzen.

## 3. Küche und Bar (10 Minuten, nur mit Lisas OK)

Laptop ins selbe WLAN wie die Metapace. Kurz prüfen, ob er sie erreicht (`nc -z -G 2 192.168.x.x 9100 && echo erreichbar`), dann im Bon-Labor:

```sh
DRUCKER_KUECHE=192.168.x.x:9100 DRUCKER_BAR=192.168.x.y:9100 npm run testbon
```

Der Bon sagt oben und unten „TEST · NICHT KOCHEN“.
Der Epson-Teil geht an den Emulator am Laptop. Läuft der nicht, meldet das Labor nach etwa 20 Sekunden einen Fehler für den Epson. Küche und Bar drucken trotzdem.

- [ ] Kommt der Bon in Küche und Bar? Umlaute und € richtig? 42 Zeichen pro Zeile?
- [ ] Weiß-auf-schwarz-Notiz lesbar? Wird abgeschnitten?
- [ ] Gleichzeitig an der Kasse einen Bon in die Küche schicken: Kommen beide?

## 4. Ausfälle durchspielen (15 Minuten)

Der Wach-Test läuft dabei mit und schreibt auf, was passiert.

- [ ] Bildschirm aus: im Tablet-Check „Ton in 30 Sekunden“ antippen, dann ausschalten. Piept es trotzdem?
- [ ] WLAN am Tablet aus und wieder an
- [ ] Mit Lisas OK: Metapace aus, `npm run testbon` starten, innerhalb einer Minute wieder einschalten. Kommt der Bon nach?
- [ ] Optional: GloriaFood wieder ganz schließen, Papier aus dem Epson, Probedruck nochmal. Meldet der Tablet-Check „leer“? Danach Papier rein und in GloriaFood einen Testdruck machen.
- [ ] Testwoche: Epson aus, Testbestellung, Epson wieder an. Kommt der Bon nach?
- [ ] Testwoche: Papier raus. Warnt das Tablet?
- [ ] Testwoche: Tablet neu starten. Was muss man tun, damit alles wieder läuft? Für den Notfallplan aufschreiben.

## 5. Ton und Platz (5 Minuten)

- [ ] Alarm bei laufender Dunstabzugshaube hörbar?
- [ ] Sieht man das Tablet von der Kasse und vom Pass aus?

## 6. Mit Lisa und dem Team (10 Minuten)

- [ ] Einen echten GloriaFood-Bon neben unseren Bon aus der Demo halten: Was fehlt? Was nervt im Stress? Was muss größer sein?
- [ ] Wer nimmt Bestellungen an? In welcher Sprache soll das Tablet sein?
- [ ] Wie wird eine Online-Bestellung heute in die Kasse getippt? Namen der Gerichte in der Kasse fotografieren, damit der Bon dieselben Namen benutzt.
- [ ] Allergen-Liste aus der README mit der Küche durchgehen

## 7. Zum Schluss (2 Minuten)

- [ ] Chrome öffnen, im Tablet-Check „Test beenden“
- [ ] Ergebnis kopieren und in die WhatsApp-Gruppe. Steht dort „eingefroren“ oder „verworfen“: gleich mit Lisa besprechen, was das für die Testwoche heißt.
- [ ] GloriaFood ist wieder vorne, nicht pausiert und druckt

Fotos und Notizen danach privat ablegen, nicht in diesem Repo: Es ist öffentlich. Auf Bon-Fotos Gästedaten abdecken.
