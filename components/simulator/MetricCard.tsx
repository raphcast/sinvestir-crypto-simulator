interface MetricCardProps {
  label: string;
  value: string;
  hint?: string;
  tone?: 'default' | 'gain' | 'loss';
}

/** Petite carte de métrique secondaire. */
export function MetricCard({ label, value, hint, tone = 'default' }: MetricCardProps) {
  const valueColor =
    tone === 'gain' ? 'text-gold' : tone === 'loss' ? 'text-loss' : 'text-ink';

  return (
    <div className="rounded-card border border-surface-border bg-surface p-4">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={`mt-1.5 text-lg font-semibold ${valueColor}`}>{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-ink-faint">{hint}</p> : null}
    </div>
  );
}
