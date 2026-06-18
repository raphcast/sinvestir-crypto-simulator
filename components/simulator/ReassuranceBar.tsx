const ITEMS = [
  'Données historiques réelles',
  'Outils 100 % gratuits',
  'Sauvegardez vos simulations',
  'Aucune donnée personnelle requise',
];

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="h-4 w-4 shrink-0 text-accent"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="9" className="fill-accent/15" />
      <path
        d="M6 10.5l2.5 2.5L14 7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Bandeau de réassurance en bas de page. */
export function ReassuranceBar() {
  return (
    <div className="mt-10 grid grid-cols-1 gap-3 rounded-card border border-surface-border bg-surface/60 p-5 sm:grid-cols-2 lg:grid-cols-4">
      {ITEMS.map((item) => (
        <div key={item} className="flex items-center gap-2.5 text-sm text-ink-muted">
          <CheckIcon />
          {item}
        </div>
      ))}
    </div>
  );
}
