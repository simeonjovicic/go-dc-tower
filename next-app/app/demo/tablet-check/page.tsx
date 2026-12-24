import type { Metadata } from 'next';
import { TabletCheck } from '@/components/TabletCheck';
import '../bestellung/demo.css';
import './tablet-check.css';

export const metadata: Metadata = {
  title: "Tablet-Check — ra'mien go DC Tower",
  description: 'Prüft am Tablet im Lokal, ob das neue Bestellsystem direkt auf den Epson drucken kann.',
  robots: { index: false, follow: false },
};

export default function TabletCheckPage() {
  return (
    <div className="bd tc">
      <TabletCheck />
    </div>
  );
}
