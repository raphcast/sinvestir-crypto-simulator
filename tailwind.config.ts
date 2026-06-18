import type { Config } from 'tailwindcss';

/**
 * Design tokens de la suite « SIMULATEURS S'investir ».
 * Toutes les couleurs de l'app sont définies ici — aucune couleur en dur
 * dans les composants (cf. README, partis pris).
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Fond bleu marine très sombre (dégradé géré dans globals.css)
        navy: {
          950: '#070b16',
          900: '#0a1020',
          850: '#0e1426',
        },
        // Surfaces (cartes, inputs)
        surface: {
          DEFAULT: '#141b2e',
          light: '#1a2236',
          border: '#232c44',
        },
        // Accent doré (logo / barre de titre / gains)
        gold: {
          DEFAULT: '#d4af37',
          bright: '#ffea8f',
        },
        // Bleu accent (sous-titres, boutons primaires, capital investi)
        accent: {
          DEFAULT: '#378ADD',
          soft: '#5fa3e6',
        },
        // Textes
        ink: {
          DEFAULT: '#f5f7fa',
          muted: '#94a3b8',
          faint: '#64748b',
        },
        // Sémantique résultats
        gain: '#d4af37',
        loss: '#e05c5c',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '1rem',
        pill: '9999px',
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.4), 0 8px 24px -12px rgba(0,0,0,0.6)',
      },
      maxWidth: {
        content: '1100px',
      },
    },
  },
  plugins: [],
};

export default config;
