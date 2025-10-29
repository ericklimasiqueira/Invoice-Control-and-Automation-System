import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",     // ✅ caminho certo agora
  out: "./db/migrations",       // ✅ onde as migrações ficarão
  dbCredentials: {
    url: process.env.DATABASE_URL!,  // ✅ lido do .env
  },
});
