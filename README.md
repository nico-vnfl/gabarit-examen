# Gabarit examen : à ne pas oublier

Stack : Next.js 16 (App Router, `cacheComponents`) + Tailwind + PostgreSQL (Docker) + Drizzle + bcrypt (auth) + Dockerfile / GitHub Actions (déploiement).

## 0. Démarrage (dans l'ordre)

- [ ] Lancer **Docker Desktop**
- [ ] Arrêter les autres projets qui utilisent le port 5432 (`docker compose down` dans leur dossier)
- [ ] `.env` : déjà présent sur ce PC. Après un `git clone` (autre PC), il n'existe **pas** (pas dans Git) → `Copy-Item .env.example .env` et le remplir :

```env
POSTGRES_USER=app
POSTGRES_PASSWORD=app_secret
POSTGRES_DB=appdb
DATABASE_URL=postgres://app:app_secret@localhost:5432/appdb
SECRET=...
```

- [ ] Générer le `SECRET` (PowerShell) :

```powershell
$bytes = New-Object byte[] 32
[System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

- [ ] Commandes :

```powershell
npm install
docker compose up -d
npx drizzle-kit push
npm run dev
```

- Site : http://localhost:3000
- Adminer : http://localhost:8080 (Système : PostgreSQL, Serveur : `db`, identifiants du `.env`)
- Santé : http://localhost:3000/api/health

## Où est quoi

| Fichier | Rôle | À l'exam |
|---|---|---|
| `db/schema.ts` | tables de la DB | **adapter** |
| `app/lib/blog.ts` | lire / créer / modifier / supprimer | **adapter** (champs) |
| `app/blog/page.tsx` | liste + supprimer | renommer / afficher les colonnes |
| `app/blog/new/page.tsx` | formulaire création | ajouter les champs |
| `app/blog/[id]/page.tsx` | détail d'un élément | afficher les colonnes |
| `app/blog/edit/[id]/page.tsx` | formulaire modification | ajouter les champs (`defaultValue`) |
| `app/components/*` | Navbar, Footer, Button, Field, ArticleEntry | Navbar (liens) |
| `app/lib/auth.ts` + `login/` + `register/` | authentification | rien |
| `app/layout.tsx`, `app/page.tsx` | titre onglet, accueil | textes |
| `Dockerfile`, `docker-compose.prod.yml`, `.github/`, `deploy/`, `scripts/`, `api/health` | déploiement (demo-app) | rien |

👉 **`Ctrl + Shift + F` → `EXAM`** : liste tous les endroits à modifier (commentaires `// EXAM:`).

## 1. Adapter à l'énoncé : chercher-remplacer

`Ctrl + Shift + H` dans VS Code, cocher **Respecter la casse** (`Aa`), exclure `node_modules, .next`.
Toujours du **plus long au plus court** :

| Chercher | Remplacer par (exemple « produit ») |
|---|---|
| `ArticleEntry` | `ProduitEntry` |
| `Articles` | `Produits` |
| `Article` | `Produit` |
| `articles` | `produits` |
| `article` | `produit` |
| `/blog` (liens, redirect) | `/produits` |
| `blog` (`app/lib/blog.ts` et imports `@/app/lib/blog`) | `produits` |

Puis **renommer à la main** (le chercher-remplacer ne renomme pas les fichiers) :
- [ ] dossier `app/blog/` → `app/produits/`
- [ ] fichier `app/lib/blog.ts` → `app/lib/produits.ts`
- [ ] fichier `app/components/ArticleEntry.tsx` → `ProduitEntry.tsx`
- [ ] vérifier les **imports**, `href`, `redirect(...)` et la **Navbar**
- [ ] textes en français visibles (`Nouvel article`, `l’article`, …)
- [ ] `title` de `metadata` dans `app/layout.tsx` + texte de l'accueil `app/page.tsx`
- [ ] Footer (nom)

Noms de la DB (`POSTGRES_DB`, etc.) : changer dans `.env` **et** `.env.example`, puis réinitialiser la base (section 4).

## 2. Ajouter une colonne / une table

1. `db/schema.ts` : ajouter la colonne (`text()`, `integer()`, `boolean()`, `timestamp().defaultNow()`, `uuid().references(() => usersTable.id)`)
2. `npx drizzle-kit push`
3. `app/lib/xxx.ts` : lire `form.get("nom")` dans create **et** edit
4. Formulaires `new` **et** `edit` : ajouter le champ avec `name="nom"` (= la clé de `form.get`)
5. Afficher la valeur dans la liste / le détail

Rappels :
- [ ] `name="..."` du champ = clé de `form.get("...")`
- [ ] Nombre → `Number(form.get("prix"))` ; case à cocher → `form.get("done") === "on"`
- [ ] Chaque écriture (create / edit / delete) → `updateTag("articles")`, même nom que `cacheTag("articles")`
- [ ] Page qui lit la DB ou `params` / `searchParams` → `export const instant = false;`
- [ ] Page liste qui utilise une fonction `"use cache"` → `await connection();` avant (sinon `npm run build` / Docker plante : pas de DB au build)
- [ ] Utilisateur connecté : `const user = await getCurrentUser();` (renvoie le login ou `null`) dans une page avec `instant = false`
- [ ] Déconnexion : `<form action={logout}><Button type="submit">Déconnexion</Button></form>`

## 3. Déploiement (Docker + GitHub)

### Tester l'image en local
```powershell
docker build -t gabarit-examen .
```

### Avant chaque push qui change `db/schema.ts`
```powershell
npm run db:generate      # crée les migrations SQL dans drizzle/ → à commiter !
```
Au démarrage du conteneur, `docker-entrypoint.sh` applique ces migrations puis lance le serveur.

⚠️ Le dossier `drizzle/` contient déjà la migration du gabarit (`articles` + `users`). Si tu as beaucoup changé le schéma et que **rien n'est encore déployé** : supprime le dossier `drizzle/` puis `npm run db:generate` → une seule migration propre.
(Si `db:generate` pose une question « renamed or created? » → choisir avec les flèches + Entrée.)

### Créer le repo GitHub (nouveau projet)
1. github.com → **New repository** → nom → **sans** README / .gitignore
2. Puis :
```powershell
git init
git branch -M main
git add .
git commit -m "Gabarit"
git remote add origin https://github.com/nico-vnfl/NOM-DU-REPO.git
git push -u origin main
```

### GitHub Actions
- `01-ci-build.yml` : à chaque push sur `main` → lint + typecheck + build de l'image + push sur `ghcr.io/<user>/<repo>`
- `02-ci-cd-ssh.yml` : déploiement sur la VM par SSH (manuel ; secrets `VM_HOST`, `VM_USER`, `VM_SSH_KEY`, `VM_APP_DIR`)
- ⚠️ La branche doit s'appeler **`main`** (`git branch -M main`)
- ⚠️ `IMAGE_NAME` en **minuscules** : `ghcr.io/nico-vnfl/gabarit-examen`

### Sur la VM (voir `deploy/VM_SETUP.md`)
Copier `docker-compose.prod.yml` + `.env` (avec `IMAGE_NAME`, `SECRET`), puis `./deploy/deploy-manual.sh`.

## 4. Si la base bloque (réinitialiser)

```powershell
docker compose down
docker volume ls
docker volume rm gabarit-examen_postgres_data
docker compose up -d
npx drizzle-kit push
```

## 5. Avant de rendre

- [ ] `npm run lint` et `npm run typecheck` passent
- [ ] `npm run build` passe (plus strict que `dev`). S'il s'arrête sur un message « upgrade recommendation » de Next : relancer la même commande
- [ ] Erreur au build « uncached or runtime data » → ajouter `export const instant = false;` (+ `await connection();` si la page lit la DB)
- [ ] `npm run db:generate` si le schéma a changé
- [ ] Tester toutes les pages de la Navbar
- [ ] `git add .` → `git commit -m "..."` → `git push` → vérifier l'onglet **Actions** sur GitHub

## Mes ajouts

-
-
-
