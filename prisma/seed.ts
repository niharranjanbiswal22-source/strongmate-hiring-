import { prisma } from "../src/lib/prisma";
import { runSeed } from "../src/lib/auto-seed";

async function main() {
  console.log("Seeding Strongmate Chemicals PostgreSQL Database...");
  await runSeed();
  console.log(
    "Seed completed: Admin, 5 positions, 100 unique reasoning MCQs (20/position), and demo candidate ready."
  );
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
