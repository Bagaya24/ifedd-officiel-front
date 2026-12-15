# IFEDD — site officiel (Next.js)

Réécriture du front de l'IFEDD en **Next.js 16 (App Router) + TypeScript strict + yarn**.
Cette première étape pose les fondations : `types`, `schemas`, `lib`, `api`, `hooks`.
Le design (pages, composants, styles) vient ensuite.

## Démarrage

```bash
corepack enable            # active yarn (Node >= 20.9, voir .nvmrc)
yarn set version stable    # (une fois) fixe Yarn 4 et écrit "packageManager"
yarn install
cp .env.example .env       # puis renseigner API_URL et NEXT_PUBLIC_FILES_URL
yarn dev
```

| Commande | Rôle |
|---|---|
| `yarn dev` / `yarn build` / `yarn start` | Développement, build, production |
| `yarn typecheck` | `tsc --noEmit` |
| `yarn lint` | ESLint (config Next.js + TypeScript) shoe|

## Variables d'environnement

| Variable | Portée | Ancien nom | Rôle |
|---|---|---|---|
| `API_URL` | **serveur** | `VITE_URL` | URL du backend (jamais exposée au navigateur) |
| `NEXT_PUBLIC_FILES_URL` | public | `VITE_CLOUD_URL_FILE` | Base des images / PDF |
| `NEXT_PUBLIC_SITE_URL` | public | — | URL canonique (SEO, Open Graph) |
| `NEXT_PUBLIC_GA_ID` | public | (en dur dans `index.html`) | Google Analytics, optionnel |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | public | — | Clé Turnstile (anti-robot candidature), optionnelle |

## Architecture

```
src/
├─ types/          Types du domaine, dérivés des schémas Zod
├─ schemas/        Contrat d'API (réponses, snake_case → camelCase) + validation des formulaires
├─ lib/
│  ├─ api/         Client HTTP : errors, shared (fetchJson), server, browser, endpoints, proxy-rules
│  ├─ auth/        Cookies de session, JWT (décodage), redirection sûre
│  └─ …            env, text, sanitize, format, files, pagination, seo, query-client
├─ api/            Un module par ressource (articles, gallery, rapports, partenaires, session)
├─ hooks/          Hooks TanStack Query + utilitaires (local storage, media query, pagination…)
├─ app/            Routes : layout, page provisoire, /api/auth/*, /api/backend
└─ proxy.ts        Protège /publication/* (ex-« middleware » dans Next 16)
```

### Flux de données

- **Lecture publique** : Server Components → `serverApi` → backend, avec cache Next.js
  (`revalidate: 300` + tags). Le HTML des articles est nettoyé par `sanitizeRichText`.
- **Administration / interactions** : composants clients → hooks → `browserApi` →
  `/api/backend?path=…` → backend. Le proxy ajoute le jeton, valide la route (liste blanche),
  contrôle l'origine et invalide le cache des pages publiques après chaque mutation.
- **Authentification** : `/api/auth/login` échange les identifiants contre le jeton du backend
  et le dépose dans un cookie **httpOnly** (`SameSite=Lax`). Le JavaScript du navigateur ne voit
  jamais le jeton (fini le `localStorage`).

Les modules `src/api/*` sont écrits une seule fois contre l'interface `HttpClient`,
puis branchés sur `serverHttp` ou `browserHttp`.

### Bugs de l'ancien code corrigés par construction

| Avant | Maintenant |
|---|---|
| Jeton lu une seule fois au chargement (`Bearer null` après login) | Cookie lu à chaque requête, côté serveur |
| `formData()` appelé avant sa déclaration (publication sans date) | Date par défaut = jour courant (`todayISO`) |
| `replaceALL` inexistant | `htmlToPlainText` / `decodeHtmlEntities` |
| `throw console.error(e)` | `ApiError` typée + `getErrorMessage` |
| `dangerouslySetInnerHTML` sans filtrage | `sanitizeRichText` (liste blanche, côté serveur) |
| `…/undefined` dans les `src` d'images | `fileUrl()` renvoie `null` |
| Pagination 0-indexée et recherche non normalisée | `paginate` 1-indexée, recherche sans accents |
| Écouteurs `resize` manuels | `useBreakpointValue` |

## Points à confirmer avec le backend

1. **« J'aime »** : l'ancien site appelait le même `add-like` pour aimer et ne plus aimer.
   Comportement reproduit dans `useArticleLike` (à confirmer : le backend décrémente-t-il ?).
2. **Pas de `GET articles/{id}`** : `getById` filtre la liste (cache partagé).
3. **Champs des modèles** déduits de l'ancien code (voir `src/schemas`). Une réponse inattendue
   lève une `ApiError` de code `INVALID_RESPONSE` au lieu de planter l'interface.
4. **Limitation de débit** (connexion, commentaires, « j'aime ») : à faire côté backend ou en edge.
5. `connexion/verify-token/{token}` n'est plus utilisé (jeton dans l'URL) : le backend vérifie
   le jeton à chaque requête protégée.

## Prochaines étapes

Pages publiques (accueil, articles, galerie, applications), administration `/publication/*`,
page `/login`, `error.tsx` / `loading.tsx` / `not-found.tsx`, sitemap & robots, tests (Vitest).
