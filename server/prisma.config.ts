import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Prisma 7: the connection URL lives here (used by the CLI for migrate/generate),
// not in schema.prisma. The runtime client connects via the pg driver adapter
// configured in src/lib/prisma.ts.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
