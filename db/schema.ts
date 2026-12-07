// décrit la structure des tables de la DB
// EXAM: c'est ICI qu'on adapte les tables à l'énoncé (renommer articlesTable, ajouter des colonnes)
// après CHAQUE changement : npx drizzle-kit push   (et avant de push sur GitHub : npm run db:generate)

import { boolean, pgTable, text, uuid } from "drizzle-orm/pg-core";
// autres types utiles : integer, timestamp, real  (à importer ici aussi)

// table des utilisateurs pour l'auth -> on n'y touche pas
export const usersTable = pgTable("users", {
  id: uuid().defaultRandom().primaryKey(), // id généré tout seul
  login: text().notNull().unique(), // email, unique => pas 2 comptes avec le même
  password: text().notNull(), // mot de passe HASHÉ (bcrypt), jamais en clair
});

// EXAM: table principale -> renommer (articles -> produits, ...) + adapter les colonnes
export const articlesTable = pgTable("articles", {
  id: uuid().defaultRandom().primaryKey(),
  title: text().notNull(),
  content: text().notNull(),
  done: boolean().default(false).notNull(), // exemple de booléen (checkbox dans edit)
  // exemples de colonnes à rajouter :
  // price: integer().notNull(),
  // createdAt: timestamp().defaultNow().notNull(),
  // userId: uuid().references(() => usersTable.id),   // lien vers un user
});
