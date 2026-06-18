/**
 * Logique de calcul PURE du simulateur.
 *
 * Ce module ne connaît ni React, ni CoinGecko : il reçoit une série de prix
 * historiques et des paramètres, et renvoie un résultat. Il est donc
 * testable indépendamment du rendu (cf. calc.test.ts).
 */
import type {
  DcaFrequency,
  InvestmentMode,
  PricePoint,
  PriceSeries,
  SimulationInput,
  SimulationResult,
} from './types';

/** Convertit une date ISO `yyyy-mm-dd` en timestamp UTC (ms). */
export function isoToTimestamp(iso: string): number {
  const ts = new Date(`${iso}T00:00:00Z`).getTime();
  if (Number.isNaN(ts)) {
    throw new Error(`Date invalide : "${iso}"`);
  }
  return ts;
}

/**
 * Retourne le prix au plus proche de `target`.
 * La série est supposée triée par timestamp croissant. Recherche
 * dichotomique puis sélection du voisin le plus proche.
 */
export function priceAt(prices: PricePoint[], target: number): number {
  if (prices.length === 0) {
    throw new Error('Série de prix vide');
  }
  const first = prices[0];
  const last = prices[prices.length - 1];
  if (target <= first[0]) return first[1];
  if (target >= last[0]) return last[1];

  let lo = 0;
  let hi = prices.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >>> 1;
    const t = prices[mid][0];
    if (t === target) return prices[mid][1];
    if (t < target) lo = mid + 1;
    else hi = mid - 1;
  }
  // À ce stade : hi = dernier index avant target, lo = premier après.
  const before = prices[hi];
  const after = prices[lo];
  return Math.abs(before[0] - target) <= Math.abs(after[0] - target)
    ? before[1]
    : after[1];
}

/** Ajoute un pas de périodicité à un timestamp (calculs en UTC). */
function addInterval(ts: number, frequency: DcaFrequency): number {
  const d = new Date(ts);
  switch (frequency) {
    case 'daily':
      d.setUTCDate(d.getUTCDate() + 1);
      break;
    case 'weekly':
      d.setUTCDate(d.getUTCDate() + 7);
      break;
    case 'monthly':
      d.setUTCMonth(d.getUTCMonth() + 1);
      break;
  }
  return d.getTime();
}

/**
 * Construit la liste des dates d'achat (timestamps ms).
 * - one-shot : un seul achat à la date de début.
 * - DCA : un achat à chaque échéance de la date de début à la date de fin incluse.
 */
export function buildPurchaseDates(
  startDate: string,
  endDate: string,
  mode: InvestmentMode,
  frequency: DcaFrequency,
): number[] {
  const start = isoToTimestamp(startDate);
  const end = isoToTimestamp(endDate);
  if (end < start) {
    throw new Error('La date de fin doit être postérieure à la date de début');
  }
  if (mode === 'oneshot') return [start];

  const dates: number[] = [];
  for (let ts = start; ts <= end; ts = addInterval(ts, frequency)) {
    dates.push(ts);
  }
  return dates;
}

/**
 * Exécute la simulation à partir d'une série de prix et de paramètres.
 * Cœur métier testé unitairement.
 */
export function simulate(
  input: SimulationInput,
  series: PriceSeries,
): SimulationResult {
  if (input.amount <= 0) {
    throw new Error('Le montant investi doit être strictement positif');
  }

  const dates = buildPurchaseDates(
    input.startDate,
    input.endDate,
    input.mode,
    input.frequency,
  );
  const endTs = isoToTimestamp(input.endDate);
  const endPrice = priceAt(series.prices, endTs);

  let units = 0;
  let invested = 0;
  for (const ts of dates) {
    const price = priceAt(series.prices, ts);
    units += input.amount / price;
    invested += input.amount;
  }

  const finalValue = units * endPrice;
  const profit = finalValue - invested;
  const profitPct = invested > 0 ? (profit / invested) * 100 : 0;

  return {
    invested,
    finalValue,
    units,
    profit,
    profitPct,
    purchaseCount: dates.length,
    startPrice: priceAt(series.prices, isoToTimestamp(input.startDate)),
    endPrice,
    source: series.source,
  };
}
