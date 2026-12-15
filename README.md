# IFEDD — site officiel (Next.js)

Frontend officiel de l'IFEDD : **Next.js 16 (App Router) + React 19 + TypeScript strict + Tailwind CSS v4 + Yarn 4**.

## Démarrage

```bash
corepack enable            # active yarn (Node >= 20.9, voir .nvmrc)
yarn install
cp .env.example .env       # puis renseigner API_URL et NEXT_PUBLIC_FILES_URL
yarn dev
```

| Commande | Rôle |
|---|---|
| `yarn dev` / `yarn build` / `yarn start` | Développement, build, production |
| `yarn typecheck` | `tsc --noEmit` |
| `yarn lint` | ESLint (config Next.js + TypeScript) |

## Variables d'environnement

| Variable | Portée | Ancien nom | Rôle |
|---|---|---|---|
| `API_URL` | **serveur** | `VITE_URL` | URL du backend (jamais exposée au navigateur) |
| `NEXT_PUBLIC_FILES_URL` | public | `VITE_CLOUD_URL_FILE` | Base des images / PDF |
| `NEXT_PUBLIC_SITE_URL` | public | — | URL canonique (SEO, Open Graph, sitemap) |
| `NEXT_PUBLIC_GA_ID` | public | (en dur dans `index.html`) | Google Analytics, optionnel |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | public | — | Clé Turnstile (anti-robot candidature) ; vide = widget désactivé |

## Pages

| Route | Description |
|---|---|
| `/` | Accueil (projets en cours, articles, rapports, partenaires) |
| `/articles`, `/article/{id}` | Articles, commentaires, « j'aime » |
| `/projets`, `/projet/{slug}` | Projets |
| `/offres`, `/offres/{slug}`, `/offres/{slug}/candidature` | Offres d'emploi et candidature (CV, lettre, autres documents) |
| `/galleries` | Galerie photos |
| `/applications` | Applications mobiles |
| `/newsletter/confirmation`, `/newsletter/desabonnement` | Confirmation / désabonnement newsletter |
| `/publication/*` | Administration (protégée) : articles, photos, partenaires, rapports, projets, offres, candidatures |
| `/login` | Connexion |

## Architecture

```
src/
├─ app/             Routes App Router + /api/auth/* et /api/backend (proxy)
├─ api/             Un module par ressource (articles, projects, offres, candidature, newsletter…)
├─ components/      UI (home, articles, projets, admin, candidature, layout, ui…)
├─ config/          Navigation, contact, horaires, applications, home
├─ data/            Accès données côté serveur
├─ hooks/           TanStack Query + utilitaires
├─ lib/
│  ├─ api/          Client HTTP, errors, shared, server, browser, endpoints, proxy-rules
│  ├─ auth/         Cookies de session (accès + refresh), JWT, redirection sûre
│  └─ …             env, text, sanitize, format, files, pagination, seo, query-keys…
├─ schemas/         Contrats d'API (Zod) + validation des formulaires
├─ types/           Types du domaine
└─ proxy.ts         Protège /publication/* (ex-middleware Next 16)
```

### Flux de données

- **Lecture publique** : Server Components → `serverApi` → backend, avec cache Next.js (`revalidate: 300` + tags). Le HTML riche est nettoyé par `sanitizeRichText`.
- **Administration / interactions** : composants clients → hooks → `browserApi` → `/api/backend?path=…` → backend. Le proxy ajoute le jeton, valide la route (liste blanche), contrôle l'origine et invalide le cache des pages publiques après mutation.
- **Authentification** : `/api/auth/login` dépose deux cookies **httpOnly** (`SameSite=Lax`) : `ifedd_token` (accès, 30 min) et `ifedd_refresh` (7 jours). Quand l'accès est expiré, le proxy `/api/backend` appelle `connexion/refresh` et rejoue la requête de façon transparente. Le JavaScript du navigateur ne voit jamais les jetons.

### SEO

- `metadataBase`, titre template, descriptions, canonicals et Open Graph/Twitter par page (`src/lib/seo.ts`).
- Image Open Graph par défaut : `public/images/og-default.png`.
- JSON-LD : `Article` sur les fiches article, `NGO` sur l'accueil.
- `sitemap.xml` dynamique (`src/app/sitemap.ts`) et `robots.txt` (`src/app/robots.ts`).
- `noindex` sur l'administration, la connexion, les candidatures, la newsletter et les résultats de recherche.

## Vérifications

```bash
yarn typecheck
yarn lint
yarn build
```

## Licence

Tous droits réservés — IFEDD.
