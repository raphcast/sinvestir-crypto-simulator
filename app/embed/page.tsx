import type { Metadata } from 'next';
import { CryptoSimulator } from '@/components/simulator/CryptoSimulator';

export const metadata: Metadata = {
  title: 'Simulateur crypto — embed',
  // Pas d'indexation pour la version iframe.
  robots: { index: false, follow: false },
};

/**
 * Version destinée à l'embarquement en iframe : le simulateur seul,
 * sans la coquille applicative (sidebar / header).
 *
 * Exemple d'intégration :
 *   <iframe src="https://<domaine>/embed" width="100%" height="900"
 *           style="border:0" loading="lazy" />
 */
export default function EmbedPage() {
  return (
    <div className="px-4 py-6 sm:px-6">
      <CryptoSimulator />
    </div>
  );
}
