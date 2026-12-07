// carte pour afficher UN élément (utilisée dans app/blog/[id]/page.tsx)
// EXAM: renommer (ArticleEntry -> ProduitEntry) + ajouter des props si besoin (ex: price: number)
import type { ReactNode } from "react";

type ArticleEntryProps = {
  title: string;
  children?: ReactNode; // ce qu'on met entre <ArticleEntry> et </ArticleEntry>
};

export default function ArticleEntry(props: ArticleEntryProps) {
  return (
    <article className="rounded-lg border border-slate-300 bg-slate-100 p-4 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
      <h2 className="text-xl font-bold">{props.title}</h2>
      {props.children}
    </article>
  );
}
