'use client';

import { useState } from 'react';
import { Brand } from './Brand';
import { SidebarContent } from './Sidebar';

/**
 * Coquille applicative : sidebar fixe en desktop, drawer hamburger en mobile,
 * header de zone de contenu avec lien « Découvrir S'investir ».
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-surface-border bg-navy-900/60 lg:block">
        <SidebarContent />
      </aside>

      {/* Drawer mobile */}
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Fermer le menu"
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-72 max-w-[80%] border-r border-surface-border bg-navy-900 shadow-xl">
            <SidebarContent />
          </div>
        </div>
      ) : null}

      {/* Zone de contenu */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-surface-border px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Ouvrir le menu"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-surface-border p-2 text-ink-muted hover:text-ink lg:hidden"
            >
              <span className="block h-0.5 w-5 bg-current" />
              <span className="mt-1 block h-0.5 w-5 bg-current" />
              <span className="mt-1 block h-0.5 w-5 bg-current" />
            </button>
            <div className="lg:hidden">
              <Brand size={28} withWordmark={false} />
            </div>
          </div>

          <a
            href="https://www.sinvestir.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-pill border border-surface-border px-4 py-1.5 text-xs font-medium text-ink-muted transition hover:border-gold/50 hover:text-gold"
          >
            Découvrir S’investir →
          </a>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
