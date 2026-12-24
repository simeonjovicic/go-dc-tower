// Startet drei emulierte Bondrucker, wie bei Lisa:
//   Epson am Tablet   → TCP 9100  (echt: Bluetooth, 80 mm, 48 Zeichen pro Zeile)
//   Küche (Metapace)  → TCP 9101  (echt: Netzwerk, 72 mm Druckbreite bei 180 dpi → 42 Zeichen)
//   Bar (Metapace)    → TCP 9102
// Vorschau im Browser: http://localhost:3100
//
// Achtung: Der Emulator lauscht im ganzen WLAN, nicht nur auf diesem Rechner.
// Deshalb nur Testdaten schicken.
import { models } from 'escpos-emulator/dist/printer-model.js';

// Metapace T-3 laut Datenblatt: 80-mm-Rolle, 72 mm Druckbreite, 180 dpi.
// 72 mm bei 180 dpi = 510 Punkte, Schrift A ist 12 Punkte breit → 42 Zeichen.
models['METAPACE-T3'] = {
  name: 'T-3',
  vendor: 'Metapace',
  paperWidthMm: 80,
  printableWidthMm: 72,
  dpi: 180,
  fonts: {
    A: { charsPerLine: 42, widthPx: 12, heightPx: 24 },
    B: { charsPerLine: 56, widthPx: 9, heightPx: 17 },
  },
  defaultFont: 'A',
  defaultCodePage: 'iso-8859-15',
};

const PRINTERS = [
  { id: 'epson', name: 'Epson am Tablet', tcpPort: 9100, model: 'TM-M30III' },
  { id: 'kueche', name: 'Küche (Metapace)', tcpPort: 9101, model: 'METAPACE-T3' },
  { id: 'bar', name: 'Bar (Metapace)', tcpPort: 9102, model: 'METAPACE-T3' },
];

process.env.PRINTERS ??= JSON.stringify(PRINTERS);
process.env.HTTP_PORT ??= '3100';

await import('escpos-emulator/dist/index.js');
