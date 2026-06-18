/**
 * Types partagés du simulateur de plus-value crypto.
 * Aucune dépendance React ici : ce module est consommé aussi bien côté
 * serveur (route API) que côté client (composant) et par les tests.
 */

/** Identifiants CoinGecko des cryptos supportées. */
export type CoinId = 'bitcoin' | 'ethereum' | 'solana';

export interface Coin {
  id: CoinId;
  /** Symbole boursier (BTC, ETH…). */
  symbol: string;
  /** Nom affiché. */
  name: string;
}

/** Mode d'investissement. */
export type InvestmentMode = 'oneshot' | 'dca';

/** Périodicité d'un investissement programmé (DCA). */
export type DcaFrequency = 'daily' | 'weekly' | 'monthly';

/** Provenance des données de prix renvoyées par l'API. */
export type PriceSource = 'coingecko' | 'mock';

/** Point de prix : [timestamp en millisecondes, prix en euros]. */
export type PricePoint = [number, number];

/** Série de prix renvoyée par la route API. */
export interface PriceSeries {
  coin: CoinId;
  source: PriceSource;
  prices: PricePoint[];
}

/** Paramètres d'une simulation (issus du formulaire). */
export interface SimulationInput {
  mode: InvestmentMode;
  /** Montant en euros : total (one-shot) ou par échéance (DCA). */
  amount: number;
  /** Utilisé uniquement en mode DCA. */
  frequency: DcaFrequency;
  /** Date de début au format ISO `yyyy-mm-dd`. */
  startDate: string;
  /** Date de fin au format ISO `yyyy-mm-dd`. */
  endDate: string;
}

/** Résultat d'une simulation. */
export interface SimulationResult {
  /** Somme totale investie (€). */
  invested: number;
  /** Valeur du portefeuille à la date de fin (€). */
  finalValue: number;
  /** Quantité de crypto accumulée. */
  units: number;
  /** Plus ou moins-value en euros (finalValue - invested). */
  profit: number;
  /** Plus ou moins-value en pourcentage. */
  profitPct: number;
  /** Nombre d'achats effectués (1 en one-shot, N en DCA). */
  purchaseCount: number;
  /** Prix unitaire au premier achat (€). */
  startPrice: number;
  /** Prix unitaire à la date de fin (€). */
  endPrice: number;
  /** Provenance des données ayant servi au calcul. */
  source: PriceSource;
}
