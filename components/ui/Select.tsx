import type { SelectHTMLAttributes } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
}

/** Liste déroulante stylée cohérente avec les champs de saisie. */
export function Select({ label, options, id, className, ...props }: SelectProps) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-muted">
        {label}
      </span>
      <select
        id={id}
        className={`w-full appearance-none rounded-xl border border-surface-border bg-surface-light px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/40 ${
          className ?? ''
        }`}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-surface-light">
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
