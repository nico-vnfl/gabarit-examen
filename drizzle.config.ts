// config de drizzle-kit (push / generate) -> pas modifier à l'exam

import { defineConfig } from "drizzle-kit";
import "dotenv/config"; // lit le .env pour avoir DATABASE_URL

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts", // où sont les tables
  out: "./drizzle", // où npm run db:generate met les migrations SQL (utilisées par Docker)
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
