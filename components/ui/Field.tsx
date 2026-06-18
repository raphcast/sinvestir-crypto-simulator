import type { InputHTMLAttributes, ReactNode } from 'react';

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  /** Unité affichée à droite dans le champ (EUR, %, …). */
  unit?: ReactNode;
}

/**
 * Champ de saisie : label au-dessus (petit gris), valeur en blanc,
 * unité optionnelle alignée à droite dans le champ.
 */
export function Field({ label, unit, id, className, ...props }: FieldProps) {
  return (
    <label htmlFor={id} className="block">
      <span className="mb-1.5 block text-xs font-medium text-ink-muted">
        {label}
      </span>
      <div className="relative">
        <input
          id={id}
          className={`w-full rounded-xl border border-surface-border bg-surface-light px-3.5 py-2.5 text-sm text-ink outline-none transition focus:border-accent focus:ring-1 focus:ring-accent/40 ${
            unit ? 'pr-14' : ''
          } ${className ?? ''}`}
          {...props}
        />
        {unit ? (
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs font-medium text-ink-faint">
            {unit}
          </span>
        ) : null}
      </div>
    </label>
  );
}
