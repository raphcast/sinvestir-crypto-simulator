import { NextResponse, type NextRequest } from 'next/server';
import { fetchPriceSeries } from '@/lib/coingecko';
import { isCoinId } from '@/lib/coins';
import { isoToTimestamp } from '@/lib/calc';

/**
 * GET /api/prices?coin=bitcoin&from=2021-01-01&to=2024-01-01
 *
 * Fetch des prix historiques côté serveur (évite CORS + amortit le
 * rate-limit CoinGecko via le cache). Renvoie une `PriceSeries`
 * (avec `source: "coingecko" | "mock"`).
 */
export async function GET(req: NextRequest): Promise<NextResponse> {
  const params = req.nextUrl.searchParams;
  const coin = params.get('coin');
  const from = params.get('from');
  const to = params.get('to');

  if (!coin || !isCoinId(coin)) {
    return NextResponse.json(
      { error: 'Paramètre "coin" manquant ou non supporté.' },
      { status: 400 },
    );
  }
  if (!from || !to) {
    return NextResponse.json(
      { error: 'Paramètres "from" et "to" requis (format yyyy-mm-dd).' },
      { status: 400 },
    );
  }

  let fromTs: number;
  let toTs: number;
  try {
    fromTs = isoToTimestamp(from);
    // +1 jour pour inclure la date de fin dans l'intervalle CoinGecko.
    toTs = isoToTimestamp(to) + 24 * 60 * 60 * 1000;
  } catch {
    return NextResponse.json({ error: 'Dates invalides.' }, { status: 400 });
  }

  if (toTs <= fromTs) {
    return NextResponse.json(
      { error: 'La date de fin doit être postérieure à la date de début.' },
      { status: 400 },
    );
  }

  const series = await fetchPriceSeries(coin, fromTs, toTs);
  return NextResponse.json(series);
}
