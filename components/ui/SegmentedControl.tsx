interface Segment<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  segments: Segment<T>[];
  onChange: (value: T) => void;
}

/** Sélecteur segmenté en pilule (ex. One-shot / DCA). */
export function SegmentedControl<T extends string>({
  label,
  value,
  segments,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-ink-muted">
        {label}
      </span>
      <div
        role="tablist"
        className="flex gap-1 rounded-pill border border-surface-border bg-surface-light p-1"
      >
        {segments.map((seg) => {
          const active = seg.value === value;
          return (
            <button
              key={seg.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(seg.value)}
              className={`flex-1 rounded-pill px-3 py-1.5 text-sm font-medium transition ${
                active
                  ? 'bg-accent text-white shadow'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {seg.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
