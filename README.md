# Gabarit examen — Next.js + Tailwind + Drizzle + PostgreSQL + Docker

CRUD complet d'exemple (« articles ») à renommer selon l'énoncé :
liste sur `/`, création `/blog/new`, détail `/blog/[id]`, modification `/blog/[id]/edit`, + auth (connexion / inscription).

**Ordre de l'examen** : 0. créer le repo → 1. lancer en local → 2-3. adapter et tester en local → 4. vérifier et pousser → 5. déployer sur la VM.

---

## 0. Créer le repo d'examen à partir du gabarit

1. **github.com → New repository** → nom (ex. `examen-web`) → **Public** (sinon la VM ne peut pas le cloner) → ne rien cocher → **Create**.
2. **PowerShell** (nom de dossier qui n'existe pas encore) :

```powershell
cd "C:\Users\nicol\OneDrive - ECAM\3BA_Technologies_web"
git clone https://github.com/nico-vnfl/gabarit-examen.git examen-web
cd examen-web
git remote set-url origin https://github.com/nico-vnfl/examen-web.git
git push -u origin main
npm install
Copy-Item .env.example .env
code .
```

---

## 1. Lancer en local (voir le site et le modifier)

1. Ouvrir **Docker Desktop**, puis dans le terminal VS Code : `docker ps` doit être **vide**. Sinon : `docker compose down` dans le dossier de l'ancien projet.
2. Lancer **seulement la base**, créer les tables, lancer le site :

```powershell
docker compose up -d db
npx drizzle-kit push
npm run dev
```

3. Ouvrir http://localhost:3000. Chaque fichier enregistré met le site à jour tout seul.
4. Après **chaque** modification de `db/schema.ts` : `Ctrl + C`, `npx drizzle-kit push`, `npm run dev`.

En cas de base cassée (erreurs de colonnes, push qui pose des questions) : `docker compose down -v` (vide la base), puis reprendre l'étape 2.

---

## 2. Les fichiers

| Ne pas toucher                                                                     | Rôle                                   |
| ---------------------------------------------------------------------------------- | -------------------------------------- |
| `Dockerfile`, `docker-entrypoint.sh`, `scripts/migrate.mjs`                        | image Docker + migrations au démarrage |
| `docker-compose.yml`                                                               | DB + app (ports sur `127.0.0.1`)       |
| `db/index.ts`, `drizzle.config.ts`, `next.config.ts`                               | configuration                          |
| `app/api/health/route.ts`                                                          | test de santé (Docker)                 |
| `.github/`, `deploy/`, `docker-compose.prod.yml`                                   | CI/CD du prof (voir 5.5)               |
| `.gitignore`, `.dockerignore`, `.prettierignore`, `.gitattributes`, `.env.example` | configuration                          |
| `app/components/Button.tsx`, `Field.tsx`                                           | composants réutilisables               |

| À adapter                                 | Quoi                                     |
| ----------------------------------------- | ---------------------------------------- |
| `package.json`                            | `"name"` (ex. `"ma-bibliotheque"`)       |
| `db/schema.ts`                            | nom de la table + colonnes               |
| `app/lib/blog.ts`                         | champs lus dans `form.get(...)`          |
| `app/components/ArticleForm.tsx`          | un champ par colonne (formulaire unique) |
| `app/components/ArticleEntry.tsx`         | carte (liste + détail)                   |
| `app/page.tsx`                            | liste : colonnes affichées               |
| `app/blog/new`, `[id]`, `[id]/edit`       | textes, colonnes affichées               |
| `app/components/Navbar.tsx`, `Footer.tsx` | liens + textes                           |
| `app/layout.tsx`                          | `title` et `description` (nom du site)   |

Pas d'authentification dans l'énoncé → **supprimer** `app/lib/auth.ts`, `app/login/`, `app/register/`, `usersTable` (schema), les liens Connexion / Inscription (Navbar), la ligne `SECRET` (`.env.example`).

---

## 3. Adapter à l'énoncé (site lancé avec `npm run dev`)

1. **Renommer** : `Ctrl + Shift + H`, cocher **Respecter la casse** (`Aa`), « fichiers à inclure » : `app, db`, du plus long au plus court (ex. « livre ») :
   `ArticleEntry` → `LivreEntry` · `ArticleForm` → `LivreForm` · `Articles` → `Livres` · `Article` → `Livre` · `articles` → `livres` · `article` → `livre` · `blog` → `livres`
   ⚠️ Remettre `<article>` et `</article>` (balise HTML) dans `LivreEntry.tsx`.
2. **Renommer les fichiers / dossiers** : `app/blog/` → `app/livres/`, `app/lib/blog.ts` → `livres.ts`, `ArticleEntry.tsx`, `ArticleForm.tsx`. Adapter les routes à l'énoncé (ex. `/books/[id]/edit` → dossiers `app/books/[id]/edit`).
3. **`db/schema.ts`** : colonnes, puis `npx drizzle-kit push`.
4. **`app/lib/…ts`** : lire chaque champ dans `createX` et `editX` (`form.get("nom")` = `name="nom"`).
5. **Formulaire** (`…Form.tsx`) : un champ par colonne + `defaultValue={x?.colonne}`.
6. **Affichage** : colonnes dans la liste (`app/page.tsx`) et le détail.
7. **Textes** : Navbar, titres `<h1>`, boutons, `title` du layout, `"name"` de `package.json`.
8. **Tester** sur http://localhost:3000 : créer, liste, détail, modifier (visible en liste **et** détail), supprimer.

Rappels :

- Page qui lit la DB ou `params` → `export const instant = false;` ; la **liste** garde `await connection();`
- Après chaque écriture → `revalidatePath("/")` (+ `revalidatePath("/x/" + id)` après une modification)
- Types : `string`, `number` en **minuscules** (`String` = erreur ESLint)
- Nombre → `Number(form.get("prix"))` · case à cocher → `form.get("done") === "on"` · date → `x.createdAt.toLocaleDateString("fr-BE")`
- Texte long → `whitespace-pre-wrap wrap-break-word` ; extrait → `texte.slice(0, 100) + "…"`
- Apostrophe dans le texte JSX → `’` (ou `{"l'article"}`)
- Naviguer = `<Link>` ; action = `<button>` dans un `<form>` ; jamais de bouton dans un lien
- Interdit (à vérifier dans l'énoncé du jour) : `"use client"`, hooks (`useState`…), `onClick`, `db.query`, `sql.raw`, `dangerouslySetInnerHTML`, `NEXT_PUBLIC_` pour un secret

### Variantes d'énoncé (testées)

Exemple : réservations (`bookingsTable`, `/bookings`). Adapter les noms.

**Champs particuliers** (schema → formulaire → lecture dans `lib`) :

| Donnée               | `db/schema.ts`                       | Formulaire                                                       | Lecture `form.get`                   |
| -------------------- | ------------------------------------ | ---------------------------------------------------------------- | ------------------------------------ |
| texte court / auteur | `text().notNull()`                   | `<Field label="Auteur" name="author" required />`                | `String(form.get("author"))`         |
| téléphone            | `text().notNull()`                   | `<Field type="tel" name="phone" autoComplete="tel" ... />`       | `String(form.get("phone"))`          |
| nombre               | `integer().notNull()`                | `<Field type="number" name="guests" min={1} ... />`              | `Number(form.get("guests"))`         |
| date + heure         | `timestamp().notNull()`              | `<Field type="datetime-local" name="time" ... />`                | `new Date(String(form.get("time")))` |
| case à cocher        | `boolean().default(false).notNull()` | `<input type="checkbox" name="done" defaultChecked={x?.done} />` | `form.get("done") === "on"`          |

`datetime-local` prérempli (dans le composant formulaire) :

```tsx
// Date -> "AAAA-MM-JJTHH:MM" attendu par <input type="datetime-local">
function toDateTimeInput(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}
// defaultValue={booking ? toDateTimeInput(booking.time) : undefined}
// affichage : booking.time.toLocaleString("fr-BE", { dateStyle: "short", timeStyle: "short" })
```

**Formulaire sur `/`, liste ailleurs** (ex. `/` = réserver, `/bookings` = liste) :

- `app/page.tsx` : seulement `<h1>` + `<BookingForm action={createBooking} submitLabel="Réserver" />` (pas de `connection()`, pas de `instant`).
- La liste va dans `app/bookings/page.tsx` (avec `export const instant = false;` et `await connection();`).
- Dans `lib` : `revalidatePath("/bookings")` et `redirect("/bookings")`.

**Liste en tableau** (`<table>` sémantique) :

```tsx
<div className="overflow-x-auto">
  <table className="w-full border-collapse text-left">
    <caption className="sr-only">Liste des réservations</caption>
    <thead>
      <tr>
        <th scope="col" className="border-b p-2">
          Nom
        </th>
        <th scope="col" className="border-b p-2">
          Personnes
        </th>
        <th scope="col" className="border-b p-2">
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
    <tbody>
      {bookings.map((booking) => (
        <tr key={booking.id}>
          <td className="border-b p-2">{booking.name}</td>
          <td className="border-b p-2">{booking.guests}</td>
          <td className="border-b p-2">
            <Link href={"/bookings/" + booking.id} className="underline">
              Modifier
            </Link>
          </td>
        </tr>
      ))}
    </tbody>
  </table>
</div>
```

**Trier la liste** (liens + `searchParams`, sans composant client) :

```ts
// lib : asc / desc importés de "drizzle-orm"
export async function getBookings(sort?: string | string[]) {
  const order =
    sort === "name" ? asc(bookingsTable.name) : asc(bookingsTable.time);
  return await db.select().from(bookingsTable).orderBy(order);
}
```

```tsx
// page liste
export default async function BookingsPage(props: PageProps<"/bookings">) {
  await connection();
  const { sort } = await props.searchParams;
  const bookings = await getBookings(sort);
  // ...
  <nav aria-label="Trier les réservations" className="mb-4 flex gap-4">
    <Link href="/bookings?sort=time" className="underline">Trier par heure</Link>
    <Link href="/bookings?sort=name" className="underline">Trier par nom</Link>
  </nav>
```

**Lire + modifier + supprimer sur une seule page** (ex. `/bookings/[id]`) : supprimer le dossier `edit`, et dans `app/bookings/[id]/page.tsx` :

```tsx
<BookingForm
  action={editBooking}
  booking={booking}
  submitLabel="Enregistrer"
/>;
{
  /* formulaire SÉPARÉ (jamais un <form> dans un autre) */
}
<form action={deleteBooking.bind(null, booking.id)} className="mt-4">
  <Button type="submit">Supprimer</Button>
</form>;
```

Le lien « Modifier » de la liste pointe alors vers `"/bookings/" + id`.

---

## 4. Avant de pousser

1. **Nettoyer** :
   - `Ctrl + Shift + F` → `EXAM` → supprimer tous ces commentaires
   - chercher `article`, `Article`, `blog`, `Gabarit`, `gabarit` → plus aucun résultat (sauf `<article>`)
   - imports inutilisés (grisés dans VS Code) → supprimer
   - remplacer ce README par :

     ```md
     # Ma Bibliothèque

     cp .env.example .env (compléter), puis docker compose up --build → http://localhost:3000
     ```

2. **Migrations** (schéma final) : supprimer le dossier dans `drizzle/`, puis `npm run db:generate` → ouvrir le `migration.sql` : bonne table, bonnes colonnes.
3. **Vérifications** — **`lint` ET `typecheck` doivent passer, sinon GitHub Actions échoue** :

```powershell
npm run format
npx prettier --check .
npm run lint
npm run typecheck
git grep -n "use client\|useState\|useEffect\|db.query\|sql.raw\|dangerously\|NEXT_PUBLIC" -- app db
```

`git grep` ne doit rien afficher.

4. **Test comme le prof** : arrêter `npm run dev` (`Ctrl + C`, sinon le port 3000 est pris), puis :

```powershell
docker compose down -v
docker compose up --build
```

`-v` vide la base de dev (sinon les migrations entrent en conflit avec `drizzle-kit push`).
→ http://localhost:3000 : tout le CRUD. Puis `Ctrl + C` et `docker compose down`.

5. **Pousser** :

```powershell
git add .
git status
git commit -m "Ma Bibliothèque"
git push
git ls-files .env .env.example
```

`git status` : pas de `.env`. `git ls-files` : affiche **seulement** `.env.example`.

6. **Fichiers à rendre** (si l'énoncé demande un zip / la table SQL) :

```powershell
git archive -o rendu.zip HEAD
```

`git archive` ne met que les fichiers suivis par Git (pas de `.env`, `node_modules`, `.next`). Table SQL : le `migration.sql` du dossier `drizzle/` (structure). Avec les données, sur la VM :

```bash
docker compose exec -T db pg_dump -U app appdb > table.sql
```

---

## 5. Déploiement sur la VM

Connexion **PuTTY** : Host `pat.infolab.ecam.be`, Port `62212`, login `student-admin`.
Coller dans PuTTY / nano = **clic droit**. Site : `https://pat.infolab.ecam.be:64312` (HTTPS) ou `http://pat.infolab.ecam.be:60812` (HTTP).
Toujours **`docker compose`** (avec un espace), jamais `docker up`.

### 5.1 Préparation de la VM — une seule fois (déjà faite)

À refaire uniquement sur une nouvelle VM.

**Docker** :

```bash
docker --version
docker compose version
```

Si « command not found » :

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 git
```

**Docker sans sudo** (groupe docker), puis se reconnecter :

```bash
sudo usermod -aG docker student-admin
exit
```

Après reconnexion : `docker ps` doit afficher un tableau (pas « permission denied »).

**Apache = reverse proxy HTTPS** vers l'app (`127.0.0.1:3000`) :

```bash
sudo a2enmod proxy proxy_http ssl headers
sudo nano /etc/apache2/sites-available/app.conf
```

Contenu de `app.conf` :

```apache
<VirtualHost *:80>
    ServerName pat.infolab.ecam.be
    ProxyPreserveHost On
    ProxyPass        / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
</VirtualHost>

<VirtualHost *:443>
    ServerName pat.infolab.ecam.be
    SSLEngine on
    SSLCertificateFile    /etc/ssl/certs/ssl-cert-snakeoil.pem
    SSLCertificateKeyFile /etc/ssl/private/ssl-cert-snakeoil.key
    ProxyPreserveHost On
    RequestHeader set X-Forwarded-Proto "https"
    ProxyPass        / http://127.0.0.1:3000/
    ProxyPassReverse / http://127.0.0.1:3000/
</VirtualHost>
```

`ProxyPreserveHost On` est obligatoire : sans lui, Next refuse les formulaires (Server Actions).

Désactiver les anciens sites (tous sauf `app.conf`), activer le nouveau :

```bash
ls /etc/apache2/sites-enabled/
sudo a2dissite 000-default.conf
sudo a2ensite app.conf
sudo apache2ctl configtest
sudo systemctl restart apache2
```

`configtest` doit afficher **Syntax OK**.

**Pare-feu** (SSH **avant** `enable`, sinon on perd la connexion) :

```bash
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
sudo ufw status
```

### 5.2 Le jour de l'examen

Déployer **tôt** (le premier build prend jusqu'à 10 minutes), puis redéployer à la fin (5.3).

**1. Ports libres ?**

```bash
docker ps
```

Le tableau doit être **vide**. Sinon, arrêter l'ancien projet dans son dossier :

```bash
cd ~/NOM-DU-DOSSIER
docker compose down
cd ~
```

**2. Récupérer le projet** :

```bash
git clone https://github.com/nico-vnfl/examen-web.git
cd examen-web
```

Si Git demande un « Username » : le repo est privé → `Ctrl + C`, le passer en Public (GitHub → Settings → Danger Zone → Change visibility), recommencer.

**3. Créer le `.env`** :

```bash
cp .env.example .env
nano .env
chmod 600 .env
```

Dans nano : remplacer `change_me` par un vrai mot de passe dans `POSTGRES_PASSWORD` **et** `DATABASE_URL` (et `SECRET` si auth). `Ctrl+O`, Entrée, `Ctrl+X`. `chmod 600` : `.env` lisible par moi seul.

**4. Lancer** (jusqu'à 10 minutes, ne pas interrompre) :

```bash
docker compose up -d --build
```

Si une erreur s'affiche à la fin (ex. `port is already allocated`) : corriger la cause, puis **toujours** repartir de zéro :

```bash
docker compose down
docker compose up -d
```

**5. Vérifier** (attendre ~30 s après le lancement : migrations + démarrage) :

```bash
docker compose ps
curl http://127.0.0.1:3000/api/health
```

`app` et `db` : **Up … (healthy)**. `curl` : `{"status":"ok","database":"connected"}`.
Si `app` reste à « Up quelques secondes » (redémarre en boucle) → `docker compose logs app --tail=40`.

**6. Navigateur** : `https://pat.infolab.ecam.be:64312` → avertissement « non sécurisé » normal (certificat auto-signé) → Continuer → tester tout le CRUD.

### 5.3 Mettre à jour après un `git push` depuis le PC

```bash
cd ~/examen-web
git pull
docker compose up -d --build
```

Si le dossier `drizzle/` a été régénéré depuis le premier déploiement (schéma changé) → vider la base puis relancer (les données sont perdues) :

```bash
docker compose down -v
docker compose up -d --build
```

### 5.4 Dépannage

| Problème                                      | Commande / solution                                                         |
| --------------------------------------------- | --------------------------------------------------------------------------- |
| Voir ce qui ne va pas                         | `docker compose ps` puis `docker compose logs app --tail=40` (ou `db`)      |
| Erreur 503 dans le navigateur                 | l'app ne tourne pas → `docker compose ps`, `docker compose logs app`        |
| `port is already allocated`                   | ancien projet lancé → `docker ps`, `docker compose down` dans son dossier   |
| `getaddrinfo ENOTFOUND db`                    | conteneurs créés pendant une erreur → `docker compose down` puis `up -d`    |
| `relation "..." does not exist`               | `drizzle/` pas régénéré → étape 4.2 sur le PC, push, puis 5.3               |
| `password authentication failed`              | mot de passe changé après le 1er lancement → `docker compose down -v`, `up` |
| `POSTGRES_PASSWORD` manquant                  | pas de `.env` dans le dossier → étape 5.2.3                                 |
| `permission denied ... docker.sock`           | se reconnecter (groupe docker) ou `sudo docker ...`                         |
| `unknown shorthand flag: 'd'`                 | `docker up` → c'est `docker compose up`                                     |
| Le build s'arrête (`Killed`, `exit code 137`) | manque de RAM → ajouter du swap (ci-dessous), relancer                      |
| Apache ne redémarre pas                       | `sudo apache2ctl configtest` → ligne fautive                                |
| Le formulaire ne fait rien en HTTPS           | `ProxyPreserveHost On` manquant dans `app.conf`                             |

Swap (mémoire d'appoint sur le disque) :

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
```

### 5.5 Option : méthode du prof (image construite par GitHub)

À chaque `git push`, `.github/workflows/01-ci-build.yml` construit l'image sur GitHub (onglet **Actions**). La VM n'a plus qu'à la télécharger (~1 min au lieu de ~10).
À utiliser **seulement si** l'énoncé la demande ou si le run Actions est **vert**. Il peut échouer pour une cause externe (`429 Too Many Requests` de Docker Hub) → revenir à 5.2.

1. GitHub → profil → **Packages** → le package du repo → **Package settings** → **Change visibility** → **Public**.
2. Sur la VM, ajouter à la fin du `.env` (nom du repo en minuscules) :

```
IMAGE_NAME=ghcr.io/nico-vnfl/examen-web
IMAGE_TAG=latest
APP_PORT=127.0.0.1:3000
```

3. Lancer (après `docker compose down` si la méthode 5.2 tournait) :

```bash
docker compose -f docker-compose.prod.yml pull app
docker compose -f docker-compose.prod.yml up -d
docker compose -f docker-compose.prod.yml ps
curl http://127.0.0.1:3000/api/health
```

Mise à jour : `git push` sur le PC → attendre le run vert → refaire `pull app` et `up -d`.
