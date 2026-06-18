import { describe, expect, it } from 'vitest';
import {
  buildPurchaseDates,
  isoToTimestamp,
  priceAt,
  simulate,
} from './calc';
import type { PriceSeries } from './types';

/** Série jouet : un prix par mois sur 4 mois, en euros. */
const series: PriceSeries = {
  coin: 'bitcoin',
  source: 'mock',
  prices: [
    [isoToTimestamp('2021-01-01'), 100],
    [isoToTimestamp('2021-02-01'), 200],
    [isoToTimestamp('2021-03-01'), 400],
    [isoToTimestamp('2021-04-01'), 800],
  ],
};

describe('priceAt', () => {
  it('renvoie le prix exact sur un point connu', () => {
    expect(priceAt(series.prices, isoToTimestamp('2021-02-01'))).toBe(200);
  });

  it('borne avant le premier point', () => {
    expect(priceAt(series.prices, isoToTimestamp('2020-06-01'))).toBe(100);
  });

  it('borne après le dernier point', () => {
    expect(priceAt(series.prices, isoToTimestamp('2022-01-01'))).toBe(800);
  });

  it('choisit le voisin le plus proche', () => {
    // 20 janvier → plus proche du 1er février (200) que du 1er janvier (100)
    expect(priceAt(series.prices, isoToTimestamp('2021-01-25'))).toBe(200);
  });
});

describe('buildPurchaseDates', () => {
  it('one-shot : une seule date', () => {
    expect(
      buildPurchaseDates('2021-01-01', '2021-04-01', 'oneshot', 'monthly'),
    ).toHaveLength(1);
  });

  it('DCA mensuel : une date par mois, fin incluse', () => {
    expect(
      buildPurchaseDates('2021-01-01', '2021-04-01', 'dca', 'monthly'),
    ).toHaveLength(4);
  });

  it('DCA hebdomadaire', () => {
    // 01 janv. → 29 janv. = 5 échéances (1, 8, 15, 22, 29)
    expect(
      buildPurchaseDates('2021-01-01', '2021-01-29', 'dca', 'weekly'),
    ).toHaveLength(5);
  });

  it('rejette une fin antérieure au début', () => {
    expect(() =>
      buildPurchaseDates('2021-04-01', '2021-01-01', 'oneshot', 'monthly'),
    ).toThrow();
  });
});

describe('simulate — one-shot', () => {
  it('calcule la plus-value (x8 de janv. à avril)', () => {
    const r = simulate(
      {
        mode: 'oneshot',
        amount: 1000,
        frequency: 'monthly',
        startDate: '2021-01-01',
        endDate: '2021-04-01',
      },
      series,
    );
    // 1000 € à 100 = 10 unités → 10 × 800 = 8000 €
    expect(r.invested).toBe(1000);
    expect(r.units).toBeCloseTo(10);
    expect(r.finalValue).toBeCloseTo(8000);
    expect(r.profit).toBeCloseTo(7000);
    expect(r.profitPct).toBeCloseTo(700);
    expect(r.purchaseCount).toBe(1);
  });

  it('gère une moins-value', () => {
    const r = simulate(
      {
        mode: 'oneshot',
        amount: 1000,
        frequency: 'monthly',
        startDate: '2021-04-01',
        endDate: '2021-04-01',
      },
      series,
    );
    expect(r.profit).toBeCloseTo(0);
  });
});

describe('simulate — DCA', () => {
  it('moyenne les prix d\'entrée sur les échéances', () => {
    const r = simulate(
      {
        mode: 'dca',
        amount: 100,
        frequency: 'monthly',
        startDate: '2021-01-01',
        endDate: '2021-04-01',
      },
      series,
    );
    // unités = 100/100 + 100/200 + 100/400 + 100/800 = 1 + 0.5 + 0.25 + 0.125 = 1.875
    expect(r.invested).toBe(400);
    expect(r.units).toBeCloseTo(1.875);
    expect(r.finalValue).toBeCloseTo(1.875 * 800); // 1500
    expect(r.profit).toBeCloseTo(1100);
    expect(r.purchaseCount).toBe(4);
  });
});

describe('simulate — garde-fous', () => {
  it('rejette un montant nul ou négatif', () => {
    expect(() =>
      simulate(
        {
          mode: 'oneshot',
          amount: 0,
          frequency: 'monthly',
          startDate: '2021-01-01',
          endDate: '2021-04-01',
        },
        series,
      ),
    ).toThrow();
  });
});
