# Simulateur de plus-value crypto — Suite « SIMULATEURS » S'investir

Simulateur de performance d'un investissement en cryptomonnaie (Bitcoin,
Ethereum, Solana), en mode **one-shot** ou **DCA** (investissement programmé),
à partir de données de marché historiques.

Ce projet transpose la logique fonctionnelle du simulateur de plus-value crypto
de S'investir au format visuel de la nouvelle suite d'outils
`simulateurs.sinvestir.fr`. Il est conçu pour, à terme, remplacer le
simulateur actuel et être embarqué en iframe sur le site principal.

---

## Lancer le projet

```bash
npm install
npm run dev      # http://localhost:3000
```

Autres scripts :

```bash
npm run build    # build de production
npm start        # sert le build
npm test         # tests unitaires de la logique de calcul (Vitest)
npm run lint     # ESLint (next/core-web-vitals)
```

> `npm run dev` fonctionne immédiatement, sans configuration ni clé d'API
> (voir la section **Données** pour le comportement de l'API).

---

## Stack

- **Next.js 14** (App Router) + **TypeScript strict** (aucun `any`)
- **Tailwind CSS** — couleurs du design system définies comme tokens dans
  [`tailwind.config.ts`](tailwind.config.ts) (jamais en dur dans les composants)
- **Vitest** pour les tests unitaires de la logique
- Aucune dépendance lourde : pas de state manager, pas de librairie de
  graphiques, pas de base de données

---

## Structure

```
app/
  layout.tsx              Fonts (serif/sans), styles globaux
  page.tsx                Page « app » : shell (sidebar + header) + simulateur
  embed/page.tsx          Version iframe nue (simulateur seul, sans shell)
  api/prices/route.ts     Route handler serveur → CoinGecko + fallback
components/
  layout/                 Brand, Sidebar, AppShell (responsive + drawer mobile)
  simulator/              CryptoSimulator (principal) + Form / Results / cartes
  ui/                     Field, Select, SegmentedControl
lib/
  types.ts                Types partagés (zéro dépendance)
  calc.ts                 Logique de calcul PURE (testable)
  calc.test.ts            Tests unitaires (12 cas)
  coingecko.ts            Client API + jeu de données de fallback
  coins.ts                Cryptos supportées
  format.ts               Formatage € / % / quantités (fr-FR)
  runSimulation.ts        Glue client : fetch /api/prices + appel de calc
```

---

## Partis pris techniques

### 1. Pas de base de données / pas de Supabase

Le simulateur est **stateless** : chaque calcul est effectué à la volée
(côté serveur pour les prix, côté client pour la simulation), sans aucune
persistance. C'est un choix délibéré pour ce cas d'usage :

- aucune donnée personnelle n'est saisie ni nécessaire ;
- aucun compte utilisateur n'est requis pour utiliser l'outil ;
- l'outil est destiné à être **embarqué en iframe** — il doit rester léger,
  sans dépendance à une infrastructure externe.

La fonctionnalité « Mes simulations » (visible dans la maquette de la suite)
relèverait d'une couche compte/persistance gérée **au niveau de la suite**,
pas du simulateur lui-même. Le brancher reviendrait à sérialiser l'objet
`SimulationInput` (déjà isolé) — aucune refonte nécessaire.

### 2. Données de prix : CoinGecko + fallback mocké

Les prix proviennent de l'API publique gratuite **CoinGecko**
(`/coins/{id}/market_chart/range`). Le fetch est fait **côté serveur** dans un
route handler ([`app/api/prices/route.ts`](app/api/prices/route.ts)) pour deux
raisons : éviter les problèmes de CORS et amortir le rate-limit derrière un
cache (`revalidate: 3600`).

**Limite réelle de l'API publique sans clé** (constatée lors du dev) :
l'historique est restreint aux **365 derniers jours** (erreur `10012` au-delà)
et le rate-limit est agressif (HTTP `429`). Or un simulateur de plus-value a
besoin de **plusieurs années** d'historique. Deux cas sont donc gérés
proprement :

1. **Clé démo CoinGecko gratuite** (recommandé) : si la variable
   d'environnement `COINGECKO_DEMO_API_KEY` est définie, elle est envoyée en
   en-tête `x-cg-demo-api-key`, ce qui débloque l'historique complet et de
   meilleurs quotas. Clé gratuite via un compte CoinGecko.
2. **Sans clé / API indisponible / rate-limit / timeout** : bascule
   automatique sur un **jeu de données mocké** (prix de référence interpolés
   mensuellement, 2017→2026). La réponse porte `source: "mock"` et l'UI
   affiche un bandeau « Données de démonstration ». La démo reste donc
   **toujours fonctionnelle**, y compris hors-ligne.

> Les prix mockés sont **indicatifs** (destinés à la démo), pas une source
> financière. Ils donnent des ordres de grandeur réalistes des grands cycles
> de marché.

Configuration (optionnelle) :

```bash
# .env.local
COINGECKO_DEMO_API_KEY=CG-xxxxxxxxxxxxxxxxxxxx
```

### 3. Composant réutilisable & embarquable

Le simulateur tient dans un seul composant principal
[`<CryptoSimulator />`](components/simulator/CryptoSimulator.tsx), **autonome** :
il gère son propre état, appelle la route `/api/prices` (chemin relatif) et
délègue le calcul à `lib/calc`. Il n'a **aucune dépendance** à la coquille
applicative (sidebar / header).

- **Réemploi dans une autre app Next.js** : copier `components/simulator/*`,
  `lib/*` et les tokens Tailwind ; monter `<CryptoSimulator />` n'importe où.
- **Embedding iframe** : la route [`/embed`](app/embed/page.tsx) monte le
  simulateur seul, sans shell :

  ```html
  <iframe src="https://<domaine>/embed" width="100%" height="900"
          style="border:0" loading="lazy"></iframe>
  ```

### 4. Séparation logique / rendu + testabilité

Toute la logique métier vit dans [`lib/calc.ts`](lib/calc.ts), qui ne connaît
ni React ni CoinGecko : il reçoit une série de prix et des paramètres, et
renvoie un `SimulationResult`. Il est donc testable indépendamment du rendu —
voir [`lib/calc.test.ts`](lib/calc.test.ts) (12 cas : one-shot, DCA, lookup de
prix au plus proche, bornes, garde-fous).

### 5. Design system en tokens

La palette de la suite (fond bleu marine, doré du logo, bleu accent, surfaces,
textes) est centralisée dans `tailwind.config.ts`. Les composants utilisent les
classes sémantiques (`bg-surface`, `text-ink-muted`, `bg-accent`, `text-gold`…),
ce qui rend un futur changement de thème trivial et garantit la cohérence.

### 6. Responsive

Sidebar fixe en desktop ; en mobile elle se replie derrière un **menu
hamburger** (drawer). Le corps passe de deux colonnes à une pile verticale.

---

## Déploiement (Vercel)

Le projet est prêt à être déployé sans configuration :

1. Pousser le dépôt sur GitHub/GitLab.
2. « Import Project » sur Vercel (framework Next.js détecté automatiquement).
3. (Optionnel) Ajouter la variable `COINGECKO_DEMO_API_KEY` dans les
   *Environment Variables* pour activer l'historique complet.

---

## Suggestions d'amélioration pour la suite `simulateurs.sinvestir.fr`

Quelques pistes concrètes, au-delà de ce simulateur, pour l'ensemble de la suite :

1. **Couche partagée « tokens + composants » entre tous les simulateurs.**
   Extraire le design system (tokens Tailwind, `Field`, `Select`, cartes de
   résultats, bandeau de réassurance) dans un petit package interne partagé.
   Chaque nouveau simulateur (intérêts composés, crypto, immobilier, retraite…)
   le consomme : cohérence visuelle garantie, et un seul endroit à maintenir.

2. **Visualisation graphique de l'évolution.** Ajouter un graphique de la
   courbe de valeur du portefeuille dans le temps (et, en DCA, les points
   d'entrée). C'est l'apport pédagogique le plus fort pour un public S'investir,
   et les données sont déjà disponibles côté résultat. À faire avec une petite
   lib SVG légère pour ne pas alourdir l'iframe.

3. **Partage & sauvegarde des simulations via l'URL.** Encoder les paramètres
   dans les query params (`?coin=bitcoin&mode=dca&...`) : simulations
   partageables, indexables, réouvrables — sans base de données. C'est aussi le
   socle naturel de la fonctionnalité « Mes simulations » côté compte.

4. **Performance & cache des prix.** Mutualiser un cache serveur des séries de
   prix (par crypto/plage) commun à toute la suite, et précharger les actifs
   populaires. Couplé au `revalidate` déjà en place, cela réduit la dépendance
   au rate-limit CoinGecko et accélère le premier rendu — critique en iframe.

---

## Notes

- Outil **à visée pédagogique** : les performances passées ne préjugent pas des
  performances futures. Les libellés et contenus sont propres à ce simulateur
  (aucun texte ni asset protégé repris de la suite existante).
- Le logo fourni est utilisé tel quel dans `public/logo-sinvestir.svg`.
