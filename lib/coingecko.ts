/**
 * Accès aux prix historiques.
 *
 * Source primaire : API publique gratuite CoinGecko
 *   GET /coins/{id}/market_chart/range?vs_currency=eur&from=<unix>&to=<unix>
 *
 * Appelée UNIQUEMENT côté serveur (route handler) afin d'éviter les
 * problèmes de CORS et de masquer le rate-limit derrière du cache.
 *
 * ⚠️ Limite connue de l'API publique SANS clé :
 *   - historique restreint aux 365 derniers jours (erreur 10012 au-delà) ;
 *   - rate-limit agressif (HTTP 429).
 * Un simulateur de plus-value crypto a besoin de plusieurs années
 * d'historique. Deux cas sont donc gérés :
 *   1. Une clé démo CoinGecko gratuite est fournie via la variable
 *      d'environnement COINGECKO_DEMO_API_KEY → historique complet débloqué.
 *   2. Aucune clé / API indisponible / rate-limit → fallback sur un jeu de
 *      données mocké (cf. README, section « Données »).
 * Le champ `source` ('coingecko' | 'mock') permet à l'UI de le signaler.
 */
import type { CoinId, PricePoint, PriceSeries } from './types';
import { isoToTimestamp } from './calc';

const COINGECKO_BASE = 'https://api.coingecko.com/api/v3';
const FETCH_TIMEOUT_MS = 6000;

interface CoinGeckoRangeResponse {
  prices: [number, number][];
}

/**
 * Récupère la série de prix d'une crypto sur un intervalle.
 * @param coin identifiant CoinGecko
 * @param fromTs début (timestamp ms)
 * @param toTs fin (timestamp ms)
 */
export async function fetchPriceSeries(
  coin: CoinId,
  fromTs: number,
  toTs: number,
): Promise<PriceSeries> {
  const from = Math.floor(fromTs / 1000);
  const to = Math.floor(toTs / 1000);
  const url = `${COINGECKO_BASE}/coins/${coin}/market_chart/range?vs_currency=eur&from=${from}&to=${to}`;

  const headers: Record<string, string> = { accept: 'application/json' };
  const apiKey = process.env.COINGECKO_DEMO_API_KEY;
  if (apiKey) {
    headers['x-cg-demo-api-key'] = apiKey;
  }

  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers,
      // Cache 1 h : limite la pression sur le rate-limit gratuit de CoinGecko.
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return buildMockSeries(coin, fromTs, toTs);
    }

    const data = (await res.json()) as CoinGeckoRangeResponse;
    if (!Array.isArray(data.prices) || data.prices.length === 0) {
      return buildMockSeries(coin, fromTs, toTs);
    }

    const prices: PricePoint[] = data.prices.map(([t, p]) => [t, p]);
    return { coin, source: 'coingecko', prices };
  } catch {
    // Timeout, réseau coupé, JSON invalide… → fallback propre.
    return buildMockSeries(coin, fromTs, toTs);
  }
}

/* ------------------------------------------------------------------ */
/* Jeu de données mocké (fallback)                                     */
/* ------------------------------------------------------------------ */

interface Anchor {
  date: string;
  price: number;
}

/**
 * Prix de référence approximatifs (EUR), espacés dans le temps.
 * Données indicatives destinées au fallback de démo — PAS une source
 * financière. On interpole linéairement entre ces ancres (cf. ci-dessous)
 * pour obtenir une granularité mensuelle, afin que le DCA reste réaliste.
 */
const MOCK_ANCHORS: Record<CoinId, Anchor[]> = {
  bitcoin: [
    { date: '2017-01-01', price: 900 },
    { date: '2017-12-01', price: 15000 },
    { date: '2018-12-01', price: 3300 },
    { date: '2019-06-01', price: 9500 },
    { date: '2020-03-01', price: 7000 },
    { date: '2021-01-01', price: 28000 },
    { date: '2021-11-01', price: 57000 },
    { date: '2022-06-01', price: 19000 },
    { date: '2023-01-01', price: 16000 },
    { date: '2023-12-01', price: 38000 },
    { date: '2024-03-01', price: 60000 },
    { date: '2024-12-01', price: 90000 },
    { date: '2026-06-01', price: 95000 },
  ],
  ethereum: [
    { date: '2017-01-01', price: 8 },
    { date: '2018-01-01', price: 1100 },
    { date: '2018-12-01', price: 120 },
    { date: '2020-03-01', price: 130 },
    { date: '2021-01-01', price: 700 },
    { date: '2021-11-01', price: 4000 },
    { date: '2022-06-01', price: 1100 },
    { date: '2023-01-01', price: 1200 },
    { date: '2024-01-01', price: 2100 },
    { date: '2024-12-01', price: 3300 },
    { date: '2026-06-01', price: 2500 },
  ],
  solana: [
    { date: '2020-04-01', price: 0.7 },
    { date: '2021-01-01', price: 1.5 },
    { date: '2021-11-01', price: 200 },
    { date: '2022-06-01', price: 35 },
    { date: '2023-01-01', price: 10 },
    { date: '2024-01-01', price: 90 },
    { date: '2024-12-01', price: 180 },
    { date: '2026-06-01', price: 140 },
  ],
};

/** Interpole linéairement les ancres en une série mensuelle. */
function interpolateMonthly(anchors: Anchor[]): PricePoint[] {
  const points = anchors.map(({ date, price }): PricePoint => [
    isoToTimestamp(date),
    price,
  ]);
  const result: PricePoint[] = [];

  for (let i = 0; i < points.length - 1; i += 1) {
    const [t0, p0] = points[i];
    const [t1, p1] = points[i + 1];
    const start = new Date(t0);
    const end = new Date(t1);

    for (
      const cursor = new Date(start);
      cursor.getTime() < end.getTime();
      cursor.setUTCMonth(cursor.getUTCMonth() + 1)
    ) {
      const ratio = (cursor.getTime() - t0) / (t1 - t0);
      result.push([cursor.getTime(), p0 + (p1 - p0) * ratio]);
    }
  }
  // Dernière ancre.
  result.push(points[points.length - 1]);
  return result;
}

function buildMockSeries(
  coin: CoinId,
  fromTs: number,
  toTs: number,
): PriceSeries {
  const series = interpolateMonthly(MOCK_ANCHORS[coin]);

  // On conserve les points utiles (avec une marge d'un an de part et d'autre)
  // pour que `priceAt` dispose toujours d'encadrants même hors intervalle.
  const filtered = series.filter(
    ([t]) => t >= fromTs - YEAR_MS && t <= toTs + YEAR_MS,
  );

  return {
    coin,
    source: 'mock',
    prices: filtered.length >= 2 ? filtered : series,
  };
}

const YEAR_MS = 365 * 24 * 60 * 60 * 1000;
