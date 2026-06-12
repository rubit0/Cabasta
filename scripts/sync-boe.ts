import { runDailyBoeSync, syncBoeAuctions } from "../lib/boe/sync";

async function main() {
  const fullSync = process.env.SYNC_FULL === "true";
  const reconcile = process.env.SYNC_RECONCILE === "true" || fullSync;
  const provinceCode = process.env.SYNC_PROVINCE_CODE;

  if (fullSync) {
    console.log("Starting full BOE sync with reconciliation...");
    const result = await runDailyBoeSync({
      provinceCode,
      requestDelayMs: Number(process.env.SYNC_DELAY_MS ?? 200),
    });
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  const maxPages = Number(process.env.SYNC_MAX_PAGES ?? 3);
  const maxItems = Number(process.env.SYNC_MAX_ITEMS ?? maxPages * 50);

  console.log(
    `Starting incremental BOE sync (maxPages=${maxPages}, maxItems=${maxItems}${provinceCode ? `, province=${provinceCode}` : ""})...`,
  );

  const result = await syncBoeAuctions({
    maxPages,
    maxItems,
    provinceCode,
    reconcile,
    updateExisting: process.env.SYNC_UPDATE_EXISTING === "true",
    requestDelayMs: Number(process.env.SYNC_DELAY_MS ?? 250),
  });

  console.log(JSON.stringify(result, null, 2));

  if (result.errors.length > 0) {
    console.error(`Completed with ${result.errors.length} errors.`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    const { prisma } = await import("../lib/db/prisma");
    await prisma.$disconnect();
  });
