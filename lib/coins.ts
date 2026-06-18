import type { Coin, CoinId } from './types';

/**
 * Cryptos supportées par le simulateur.
 * Volontairement limité (le simulateur original couvre 7000+ actifs) :
 * pour ce test on garde BTC / ETH / SOL. Ajouter une crypto = ajouter
 * une entrée ici + un jeu de prix mocké dans `coingecko.ts`.
 */
export const COINS: Coin[] = [
  { id: 'bitcoin', symbol: 'BTC', name: 'Bitcoin' },
  { id: 'ethereum', symbol: 'ETH', name: 'Ethereum' },
  { id: 'solana', symbol: 'SOL', name: 'Solana' },
];

export const COIN_IDS: CoinId[] = COINS.map((c) => c.id);

export function isCoinId(value: string): value is CoinId {
  return (COIN_IDS as string[]).includes(value);
}

export function getCoin(id: CoinId): Coin {
  const coin = COINS.find((c) => c.id === id);
  if (!coin) throw new Error(`Crypto inconnue : ${id}`);
  return coin;
}
