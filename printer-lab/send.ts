// Schickt fertige Bon-Bytes an einen Drucker. Derselbe Code für Emulator und echte Geräte:
// nur die Adresse ändert sich.
//   "host:port"     Netzwerkdrucker oder Emulator (rohes ESC/POS auf Port 9100)
//   "/dev/cu.…"     am Mac per Bluetooth gekoppelter Drucker (Serial Port). Ungetestet,
//                   bis wir einen echten Epson haben.
import net from 'node:net';
import { open } from 'node:fs/promises';

export type Target = { label: string; address: string; cols: number };

/** Druckerziele. Mit Umgebungsvariablen auf echte Geräte umstellbar, z. B. DRUCKER_KUECHE=192.168.1.50:9100 */
export function targets() {
  return {
    epson: {
      label: 'Epson am Tablet',
      address: process.env.DRUCKER_EPSON ?? '127.0.0.1:9100',
      cols: Number(process.env.ZEICHEN_EPSON ?? 48), // TM-m30-Reihe: 48, mobiler 58-mm-Drucker: 32
    },
    kueche: { label: 'Küche', address: process.env.DRUCKER_KUECHE ?? '127.0.0.1:9101', cols: 42 },
    bar: { label: 'Bar', address: process.env.DRUCKER_BAR ?? '127.0.0.1:9102', cols: 42 },
  } satisfies Record<string, Target>;
}

function sendTcp(address: string, data: Uint8Array, timeoutMs: number): Promise<void> {
  const i = address.lastIndexOf(':');
  const host = address.slice(0, i);
  const port = Number(address.slice(i + 1));
  return new Promise((resolve, reject) => {
    let written = false;
    const socket = net.createConnection({ host, port });
    socket.setTimeout(timeoutMs);
    socket.on('connect', () => socket.end(data, () => { written = true; }));
    // Manche Drucker schließen die Verbindung nicht selbst: Wenn alles raus ist, gilt das als gedruckt.
    socket.on('timeout', () => {
      socket.destroy();
      if (written) resolve();
      else reject(new Error('keine Antwort'));
    });
    socket.on('error', reject);
    socket.on('close', (hadError) => { if (!hadError) resolve(); });
  });
}

async function sendSerial(path: string, data: Uint8Array): Promise<void> {
  const file = await open(path, 'w');
  try {
    await file.write(data);
  } finally {
    await file.close();
  }
}

type PrintOptions = { tries?: number; waitMs?: number; log?: (msg: string) => void };

/**
 * Druckt einen Bon. Ist der Drucker nicht erreichbar, wartet der Bon und es wird
 * erneut versucht: Es geht nichts verloren, solange der Drucker innerhalb der Versuche zurückkommt.
 */
export async function print(t: Target, data: Uint8Array, opts: PrintOptions = {}): Promise<void> {
  const { tries = 10, waitMs = 2000, log = console.log } = opts;
  for (let attempt = 1; ; attempt++) {
    try {
      if (t.address.startsWith('/dev/')) await sendSerial(t.address, data);
      else await sendTcp(t.address, data, 5000);
      log(`✓ ${t.label}: Bon gedruckt`);
      return;
    } catch (err) {
      const code = (err as { code?: string }).code;
      const why = code === 'ECONNREFUSED' ? 'offline' : code ?? (err as Error).message;
      if (attempt >= tries) throw new Error(`${t.label}: nach ${attempt} Versuchen nicht erreichbar (${why})`);
      log(`… ${t.label} ${why}, Bon wartet. Neuer Versuch in ${waitMs / 1000} s (${attempt}/${tries})`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
}
