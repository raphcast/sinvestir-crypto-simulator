import { AppShell } from '@/components/layout/AppShell';
import { CryptoSimulator } from '@/components/simulator/CryptoSimulator';

export default function HomePage() {
  return (
    <AppShell>
      <CryptoSimulator />
    </AppShell>
  );
}
