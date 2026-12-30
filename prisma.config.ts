import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  // Untuk "npm run db:deploy" pakai DIRECT_URL (Session pooler, port 5432) bila ada.
  datasource: { url: process.env.DIRECT_URL || process.env.DATABASE_URL || "" },
});
