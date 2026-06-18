/** Formatage des montants et pourcentages (locale fr-FR). */

const eurFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
});

const eurPreciseFormatter = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 2,
});

const pctFormatter = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 2,
});

/** Montant en euros, arrondi à l'unité (ex. « 8 000 € »). */
export function formatEur(value: number): string {
  return eurFormatter.format(value);
}

/** Montant en euros avec décimales (ex. « 1 234,56 € »). */
export function formatEurPrecise(value: number): string {
  return eurPreciseFormatter.format(value);
}

/** Pourcentage signé (ex. « +700 % », « -12,5 % »). */
export function formatPctSigned(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${pctFormatter.format(value)} %`;
}

/** Quantité de crypto (jusqu'à 6 décimales significatives). */
export function formatUnits(value: number, symbol: string): string {
  const formatted = new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits: 6,
  }).format(value);
  return `${formatted} ${symbol}`;
}
