import type { Metadata } from 'next';
import { OrderDemo } from '@/components/OrderDemo';
import './demo.css';

export const metadata: Metadata = {
  title: "Bestell-Demo — ra'mien go DC Tower",
  description: 'Interne Demo: wie eine Online-Bestellung über die eigene Website vom Gast bis in die Küche läuft.',
  robots: { index: false, follow: false },
};

export default function OrderDemoPage() {
  return <OrderDemo />;
}
