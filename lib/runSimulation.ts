import { simulate } from './calc';
import type { CoinId, PriceSeries, SimulationInput, SimulationResult } from './types';

export interface RunSimulationParams extends SimulationInput {
  coin: CoinId;
}

/**
 * Récupère les prix via la route API puis exécute le calcul.
 * Côté client : un seul aller-retour réseau, le calcul reste local.
 */
export async function runSimulation(
  params: RunSimulationParams,
  signal?: AbortSignal,
): Promise<SimulationResult> {
  const query = new URLSearchParams({
    coin: params.coin,
    from: params.startDate,
    to: params.endDate,
  });

  const res = await fetch(`/api/prices?${query.toString()}`, { signal });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(body?.error ?? 'Impossible de récupérer les prix.');
  }

  const series = (await res.json()) as PriceSeries;
  return simulate(params, series);
}
