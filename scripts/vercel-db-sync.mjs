import { execSync } from "node:child_process";

const dbUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  process.env.STORAGE_DATABASE_URL ||
  process.env.STORAGE_POSTGRES_URL ||
  process.env.STORAGE_URL ||
  process.env.NEON_DATABASE_URL ||
  "";

if (dbUrl && !process.env.DATABASE_URL) {
  process.env.DATABASE_URL = dbUrl;
}

const isPostgres =
  (dbUrl.startsWith("postgresql://") || dbUrl.startsWith("postgres://")) &&
  !dbUrl.includes("USER:PASSWORD") &&
  !dbUrl.includes("example");

if (!isPostgres) {
  console.log(
    "[db-sync] Skipping automatic `prisma db push` (no live PostgreSQL DATABASE_URL detected in build env)."
  );
  process.exit(0);
}

try {
  console.log("[db-sync] PostgreSQL URL detected. Running prisma db push...");
  execSync("npx prisma db push --skip-generate", { stdio: "inherit" });
  console.log("[db-sync] Running idempotent seed...");
  execSync("npx tsx prisma/seed.ts", { stdio: "inherit" });
  console.log("[db-sync] Schema & seed synchronized cleanly.");
} catch (error) {
  console.error("[db-sync] Database sync failed during build:", error);
  process.exit(1);
}
