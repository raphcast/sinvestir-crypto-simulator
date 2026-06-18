import { Brand } from './Brand';

interface NavItem {
  label: string;
  icon: string;
  active?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Tableau de bord', icon: '▦' },
  { label: 'Les simulateurs', icon: '◷', active: true },
  { label: 'Mes simulations', icon: '☰' },
  { label: 'Gérer mon compte', icon: '⚙' },
];

/**
 * Contenu de la barre latérale : profil utilisateur puis navigation.
 * Rendu identique en desktop (colonne fixe) et en drawer mobile.
 * Les liens sont décoratifs (maquette d'app) pour ce test.
 */
export function SidebarContent() {
  return (
    <div className="flex h-full flex-col gap-8 p-5">
      <Brand />

      {/* Profil utilisateur */}
      <div className="flex items-center gap-3 rounded-card border border-surface-border bg-surface p-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-semibold text-accent-soft">
          RC
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">Raphaël C.</p>
          <p className="truncate text-xs text-ink-faint">Compte démo</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.label}
            href="#"
            aria-current={item.active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
              item.active
                ? 'bg-accent/15 font-medium text-ink'
                : 'text-ink-muted hover:bg-surface hover:text-ink'
            }`}
          >
            <span className="text-base text-ink-faint">{item.icon}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="mt-auto rounded-card border border-surface-border bg-surface p-4">
        <p className="text-xs font-medium text-ink">Outils 100 % gratuits</p>
        <p className="mt-1 text-xs text-ink-faint">
          Simulez, comparez, décidez en toute autonomie.
        </p>
      </div>
    </div>
  );
}
