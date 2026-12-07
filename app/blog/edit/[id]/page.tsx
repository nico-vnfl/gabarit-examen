// formulaire de MODIFICATION "/blog/edit/<id>" -> appelle editArticle() de app/lib/blog.ts
// EXAM: mêmes champs que new/page.tsx mais avec defaultValue = valeur actuelle
import Field from "@/app/components/Field";
import Button from "@/app/components/Button";
import { getArticle, editArticle } from "@/app/lib/blog";

export const instant = false; // obligatoire car on lit params

export default async function EditArticlePage(
  props: PageProps<"/blog/edit/[id]">,
) {
  const { id } = await props.params;
  const article = await getArticle(id);

  if (!article) {
    return <p className="p-4">Article introuvable.</p>;
  }

  return (
    <main className="mx-auto w-full max-w-2xl p-4">
      <h1 className="mb-6 text-2xl font-bold">Modifier l’article</h1>

      <form action={editArticle} className="flex flex-col gap-4">
        {/* champ caché pour que editArticle sache QUEL article modifier */}
        <input type="hidden" name="id" value={id} />

        <Field label="Titre" name="title" defaultValue={article.title} required />

        <label className="flex flex-col gap-2">
          <span>Contenu</span>
          <textarea
            name="content"
            defaultValue={article.content}
            rows={8}
            required
            className="w-full rounded border border-slate-400 bg-white p-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        {/* checkbox : envoie "on" si cochée -> form.get("done") === "on" */}
        <label className="flex items-center gap-2">
          <input type="checkbox" name="done" defaultChecked={article.done} />
          <span>Terminé</span>
        </label>

        <Button type="submit">Enregistrer</Button>
      </form>
    </main>
  );
}
