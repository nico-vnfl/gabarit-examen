// DÉTAIL d'un article "/blog/<id>" ([id] = partie variable de l'URL)
// EXAM: afficher les nouvelles colonnes ici (ex: <p>{article.price} €</p>)
import Link from "next/link";
import ArticleEntry from "@/app/components/ArticleEntry";
import { getArticle } from "@/app/lib/blog";

export const instant = false; // obligatoire car on lit params

export default async function ArticlePage(props: PageProps<"/blog/[id]">) {
  const { id } = await props.params; // l'id vient de l'URL
  const article = await getArticle(id);

  if (!article) {
    return <p className="p-4">Article introuvable.</p>;
  }

  return (
    <section className="mx-auto w-full max-w-4xl p-4">
      <ArticleEntry title={article.title}>
        <p className="mt-3 whitespace-pre-wrap">{article.content}</p>
        <p className="mt-3">{article.done ? "Terminé" : "Pas terminé"}</p>
      </ArticleEntry>

      <Link
        href={"/blog/edit/" + id}
        className="mt-4 inline-block rounded border bg-blue-900 px-4 py-2 text-white hover:bg-gray-800"
      >
        Modifier
      </Link>
    </section>
  );
}
