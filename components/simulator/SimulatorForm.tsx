import { Field } from '@/components/ui/Field';
import { Select } from '@/components/ui/Select';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { COINS } from '@/lib/coins';
import type { DcaFrequency, InvestmentMode } from '@/lib/types';
import type { RunSimulationParams } from '@/lib/runSimulation';

interface SimulatorFormProps {
  value: RunSimulationParams;
  onChange: (patch: Partial<RunSimulationParams>) => void;
  onSubmit: () => void;
  loading: boolean;
}

const FREQUENCY_OPTIONS: { value: DcaFrequency; label: string }[] = [
  { value: 'daily', label: 'Quotidien' },
  { value: 'weekly', label: 'Hebdomadaire' },
  { value: 'monthly', label: 'Mensuel' },
];

const MODE_SEGMENTS: { value: InvestmentMode; label: string }[] = [
  { value: 'oneshot', label: 'One-shot' },
  { value: 'dca', label: 'DCA' },
];

export function SimulatorForm({
  value,
  onChange,
  onSubmit,
  loading,
}: SimulatorFormProps) {
  const isDca = value.mode === 'dca';

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-card border border-surface-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-4">
        <Select
          id="coin"
          label="Cryptomonnaie"
          value={value.coin}
          onChange={(e) =>
            onChange({ coin: e.target.value as RunSimulationParams['coin'] })
          }
          options={COINS.map((c) => ({
            value: c.id,
            label: `${c.name} (${c.symbol})`,
          }))}
        />

        <SegmentedControl<InvestmentMode>
          label="Mode d'investissement"
          value={value.mode}
          segments={MODE_SEGMENTS}
          onChange={(mode) => onChange({ mode })}
        />

        <Field
          id="amount"
          label={isDca ? 'Montant par versement' : 'Montant investi'}
          type="number"
          min={1}
          step="any"
          unit="EUR"
          value={Number.isFinite(value.amount) ? value.amount : ''}
          onChange={(e) => onChange({ amount: e.target.valueAsNumber })}
        />

        {isDca ? (
          <Select
            id="frequency"
            label="Fréquence des versements"
            value={value.frequency}
            onChange={(e) =>
              onChange({ frequency: e.target.value as DcaFrequency })
            }
            options={FREQUENCY_OPTIONS}
          />
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field
            id="startDate"
            label="Date de début"
            type="date"
            value={value.startDate}
            max={value.endDate}
            onChange={(e) => onChange({ startDate: e.target.value })}
          />
          <Field
            id="endDate"
            label="Date de fin"
            type="date"
            value={value.endDate}
            min={value.startDate}
            onChange={(e) => onChange({ endDate: e.target.value })}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-1 rounded-pill bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-soft disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Calcul en cours…' : 'Calculer ma performance'}
        </button>
      </div>
    </form>
  );
}
