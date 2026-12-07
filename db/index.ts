// connexion à la DB, on n'y touche pas à l'exam
// DATABASE_URL vient du .env (en local) ou du docker-compose (en prod)

import { drizzle } from "drizzle-orm/node-postgres";

// forme { connection: ... } et pas drizzle(process.env.DATABASE_URL!) :
// sinon le build Docker plante (pas de DATABASE_URL pendant le build)
export const db = drizzle({
  connection: { connectionString: process.env.DATABASE_URL },
});
