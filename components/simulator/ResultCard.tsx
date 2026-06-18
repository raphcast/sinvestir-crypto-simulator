import { formatEur, formatPctSigned } from '@/lib/format';
import type { SimulationResult } from '@/lib/types';

/**
 * Carte de résultat principale : valeur finale en grand + barre de
 * répartition bicolore (capital investi vs plus/moins-value).
 */
export function ResultCard({ result }: { result: SimulationResult }) {
  const isGain = result.profit >= 0;

  // Référence de la barre : la valeur finale en cas de gain, le capital
  // investi en cas de perte (le segment coloré représente alors la part
  // de capital restante).
  const reference = isGain ? result.finalValue : result.invested;
  const capitalWidth = reference > 0
    ? Math.min(100, ((isGain ? result.invested : result.finalValue) / reference) * 100)
    : 0;
  const secondWidth = 100 - capitalWidth;

  return (
    <div className="rounded-card border border-surface-border bg-surface p-5 sm:p-6">
      <div className="flex items-center gap-2.5">
        <span className="h-4 w-1 rounded-pill bg-accent" />
        <h2 className="text-sm font-semibold text-ink">Vos résultats</h2>
      </div>

      <p className="mt-4 text-xs text-ink-muted">
        Valeur finale du portefeuille
      </p>
      <p className="mt-1 text-3xl font-bold tracking-tight text-ink">
        {formatEur(result.finalValue)}
      </p>
      <p
        className={`mt-1 text-sm font-medium ${
          isGain ? 'text-gold' : 'text-loss'
        }`}
      >
        {isGain ? '+' : ''}
        {formatEur(result.profit)} ({formatPctSigned(result.profitPct)})
      </p>

      {/* Légende au-dessus de la barre */}
      <div className="mt-5 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-ink-muted">
          <span className="h-2 w-2 rounded-full bg-accent" />
          Capital investi
          <span className="font-medium text-ink">
            {formatEur(result.invested)}
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-ink-muted">
          <span
            className={`h-2 w-2 rounded-full ${isGain ? 'bg-gold' : 'bg-loss'}`}
          />
          {isGain ? 'Plus-value' : 'Moins-value'}
          <span
            className={`font-medium ${isGain ? 'text-gold' : 'text-loss'}`}
          >
            {formatEur(result.profit)}
          </span>
        </span>
      </div>

      {/* Barre de répartition bicolore */}
      <div className="mt-2 flex h-3 w-full overflow-hidden rounded-pill bg-navy-850">
        <div
          className="h-full bg-accent"
          style={{ width: `${capitalWidth}%` }}
        />
        <div
          className={`h-full ${isGain ? 'bg-gold' : 'bg-loss'}`}
          style={{ width: `${secondWidth}%` }}
        />
      </div>
    </div>
  );
}
