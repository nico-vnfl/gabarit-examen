// LISTE de tous les articles "/blog" (+ bouton supprimer)
// EXAM: renommer le dossier app/blog -> app/produits (l'URL devient /produits)
import Link from "next/link";
import { connection } from "next/server";
import Button from "@/app/components/Button";
import { getArticles, deleteArticle } from "@/app/lib/blog";

export const instant = false; // page qui attend la DB => autorisé à bloquer

export default async function ArticlesPage() {
  // connection() : la page est faite à chaque visite et PAS au build
  // sans ça, npm run build / Docker plante (pas de DB pendant le build)
  await connection();
  const articles = await getArticles();

  return (
    <section className="mx-auto w-full max-w-4xl p-4">
      <h1 className="mb-4 text-2xl font-bold">Articles</h1>

      {articles.length === 0 && <p>Aucun article.</p>}

      <ul className="flex list-none flex-col gap-4">
        {/* .map : une <li> par élément, key = id unique obligatoire */}
        {articles.map((article) => (
          <li key={article.id}>
            <Link
              href={"/blog/" + article.id}
              className="block rounded-lg border border-slate-300 bg-slate-100 p-4 text-xl font-bold text-slate-900 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              {article.title}
            </Link>
            {/* .bind(null, id) : donne l'id à deleteArticle quand on clique */}
            <form action={deleteArticle.bind(null, article.id)} className="mt-2">
              <Button type="submit">Supprimer</Button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
