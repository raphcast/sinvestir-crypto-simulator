import { ResultCard } from './ResultCard';
import { MetricCard } from './MetricCard';
import {
  formatEur,
  formatEurPrecise,
  formatPctSigned,
  formatUnits,
} from '@/lib/format';
import type { SimulationResult } from '@/lib/types';

export type ResultStatus = 'idle' | 'loading' | 'success' | 'error';

interface SimulatorResultsProps {
  status: ResultStatus;
  result: SimulationResult | null;
  error: string | null;
  symbol: string;
}

export function SimulatorResults({
  status,
  result,
  error,
  symbol,
}: SimulatorResultsProps) {
  if (status === 'error') {
    return (
      <Placeholder>
        <p className="text-sm text-loss">{error ?? 'Une erreur est survenue.'}</p>
      </Placeholder>
    );
  }

  if (status === 'loading' || !result) {
    return (
      <Placeholder>
        <p className="text-sm text-ink-muted">
          {status === 'loading'
            ? 'Récupération des prix historiques…'
            : 'Renseignez vos paramètres puis lancez le calcul.'}
        </p>
      </Placeholder>
    );
  }

  const isGain = result.profit >= 0;
  const multiplier = result.invested > 0 ? result.finalValue / result.invested : 0;
  const averageCost = result.units > 0 ? result.invested / result.units : 0;

  return (
    <div className="flex flex-col gap-4">
      <ResultCard result={result} />

      <div className="grid grid-cols-2 gap-3">
        <MetricCard
          label="Performance"
          value={formatPctSigned(result.profitPct)}
          tone={isGain ? 'gain' : 'loss'}
          hint="Rendement total"
        />
        <MetricCard
          label="Multiplicateur"
          value={`× ${multiplier.toFixed(2)}`}
          hint="Capital final / investi"
        />
        <MetricCard
          label="Quantité accumulée"
          value={formatUnits(result.units, symbol)}
        />
        <MetricCard
          label="Versements"
          value={String(result.purchaseCount)}
          hint={result.purchaseCount > 1 ? 'Achats programmés' : 'Achat unique'}
        />
        <MetricCard
          label="Prix de revient moyen"
          value={formatEurPrecise(averageCost)}
        />
        <MetricCard
          label="Prix à la sortie"
          value={formatEur(result.endPrice)}
        />
      </div>

      {result.source === 'mock' ? (
        <p className="rounded-xl border border-gold/30 bg-gold/5 px-4 py-2.5 text-xs text-gold/90">
          ⚠️ Données de démonstration : l’API CoinGecko est indisponible ou
          limitée. Les résultats sont approximatifs (cf. README).
        </p>
      ) : null}
    </div>
  );
}

function Placeholder({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center rounded-card border border-dashed border-surface-border bg-surface/40 p-6 text-center">
      {children}
    </div>
  );
}
