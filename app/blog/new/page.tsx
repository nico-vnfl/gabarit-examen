// formulaire de CRÉATION "/blog/new" -> appelle createArticle() de app/lib/blog.ts
// EXAM: un champ par colonne de la table ; name="..." = clé de form.get("...")
import Field from "@/app/components/Field";
import Button from "@/app/components/Button";
import { createArticle } from "@/app/lib/blog";

export default function NewArticlePage() {
  return (
    <main className="mx-auto w-full max-w-md p-4">
      <h1 className="mb-6 text-3xl font-bold">Nouvel article</h1>

      <form action={createArticle} className="flex flex-col gap-4">
        <Field label="Titre" type="text" name="title" required />
        {/* nombre : <Field label="Prix" type="number" name="price" required /> */}

        {/* texte long => textarea (Field = input sur une ligne) */}
        <label className="flex flex-col gap-2">
          <span>Contenu</span>
          <textarea
            name="content"
            rows={6}
            required
            className="w-full min-w-0 rounded border border-slate-400 bg-white p-2 text-slate-900 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </label>

        <Button type="submit">Publier</Button>
      </form>
    </main>
  );
}
