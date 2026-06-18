'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { SimulatorForm } from './SimulatorForm';
import { SimulatorResults, type ResultStatus } from './SimulatorResults';
import { ReassuranceBar } from './ReassuranceBar';
import { getCoin } from '@/lib/coins';
import { runSimulation, type RunSimulationParams } from '@/lib/runSimulation';
import type { SimulationResult } from '@/lib/types';

const DEFAULT_FORM: RunSimulationParams = {
  coin: 'bitcoin',
  mode: 'oneshot',
  amount: 1000,
  frequency: 'monthly',
  startDate: '2021-01-01',
  endDate: '2025-01-01',
};

interface CryptoSimulatorProps {
  /** Masque le bandeau de réassurance (utile en mode embed compact). */
  showReassurance?: boolean;
}

/**
 * Simulateur de plus-value crypto — composant autonome et réutilisable.
 *
 * Self-contained : il gère son propre état, appelle la route `/api/prices`
 * (chemin relatif) et délègue le calcul à `lib/calc`. Aucune dépendance au
 * shell applicatif : il peut être monté tel quel dans une autre app Next.js
 * ou via la route `/embed` pour un usage en iframe.
 */
export function CryptoSimulator({ showReassurance = true }: CryptoSimulatorProps) {
  const [form, setForm] = useState<RunSimulationParams>(DEFAULT_FORM);
  const [status, setStatus] = useState<ResultStatus>('idle');
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const update = useCallback((patch: Partial<RunSimulationParams>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const submit = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('loading');
    setError(null);
    try {
      const res = await runSimulation(form, controller.signal);
      if (controller.signal.aborted) return;
      setResult(res);
      setStatus('success');
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof Error ? err.message : 'Erreur inconnue.');
      setStatus('error');
    }
  }, [form]);

  // Calcul initial au montage (démo immédiate).
  useEffect(() => {
    void submit();
    return () => abortRef.current?.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const symbol = getCoin(form.coin).symbol;

  return (
    <div className="mx-auto w-full max-w-content">
      {/* Bloc titre */}
      <div className="text-center">
        <div className="flex items-center justify-center gap-3">
          <span className="title-rule" />
          <h1 className="text-xl font-bold uppercase tracking-wide text-ink sm:text-2xl">
            Simulateur de plus-value crypto
          </h1>
          <span className="title-rule" />
        </div>
        <p className="mt-2 text-sm font-medium text-accent">
          One-shot ou investissement programmé (DCA)
        </p>
        <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
          Estimez la performance théorique d’un investissement crypto à partir
          de données de marché historiques. À titre indicatif — les
          performances passées ne préjugent pas des performances futures.
        </p>
      </div>

      {/* Corps deux colonnes */}
      <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SimulatorForm
          value={form}
          onChange={update}
          onSubmit={() => void submit()}
          loading={status === 'loading'}
        />
        <SimulatorResults
          status={status}
          result={result}
          error={error}
          symbol={symbol}
        />
      </div>

      {showReassurance ? <ReassuranceBar /> : null}
    </div>
  );
}
