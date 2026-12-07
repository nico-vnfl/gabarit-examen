// toutes les fonctions qui touchent à la table des articles (lire / créer / modifier / supprimer)
// EXAM: renommer le fichier (blog.ts -> produits.ts) + adapter les champs à la table de schema.ts

"use server"; // tourne sur le serveur => les formulaires peuvent appeler ces fonctions directement

import { db } from "@/db";
import { articlesTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cacheTag, updateTag } from "next/cache";
import { redirect } from "next/navigation";

// LIRE tout -> utilisé par app/blog/page.tsx
export async function getArticles() {
  "use cache"; // garde le résultat en mémoire pour pas refaire la requête à chaque fois
  cacheTag("articles"); // nom du cache -> updateTag("articles") le vide après une écriture
  return await db.select().from(articlesTable);
  // trier : .orderBy(articlesTable.title)  (importer asc/desc de drizzle-orm pour desc(...))
}

// LIRE un seul (par id) -> utilisé par [id] et edit/[id]
export async function getArticle(id: string) {
  const results = await db
    .select()
    .from(articlesTable)
    .where(eq(articlesTable.id, id))
    .limit(1);
  return results[0]; // undefined si pas trouvé
}

// CRÉER -> formulaire de app/blog/new/page.tsx
export async function createArticle(form: FormData) {
  // form.get("...") = le name="..." du champ dans le formulaire
  const title = form.get("title")?.toString();
  const content = form.get("content")?.toString();
  // nombre : const price = Number(form.get("price"));
  if (!title || !content) throw new Error("Champs manquants");

  await db.insert(articlesTable).values({ title, content });

  updateTag("articles"); // vide le cache sinon la liste n'affiche pas le nouvel élément
  redirect("/blog");
}

// MODIFIER -> formulaire de app/blog/edit/[id]/page.tsx (l'id est dans un input hidden)
export async function editArticle(form: FormData) {
  const id = String(form.get("id"));
  await db
    .update(articlesTable)
    .set({
      title: String(form.get("title")),
      content: String(form.get("content")),
      done: form.get("done") === "on", // checkbox cochée => "on", sinon null
    })
    .where(eq(articlesTable.id, id));

  updateTag("articles");
  redirect("/blog/" + id); // retour sur la page de l'élément
}

// SUPPRIMER -> bouton de app/blog/page.tsx (id passé avec .bind)
export async function deleteArticle(id: string) {
  await db.delete(articlesTable).where(eq(articlesTable.id, id));
  updateTag("articles");
  redirect("/blog");
}
