import { prisma } from "@/lib/db/prisma";
import { isAuctionExpired } from "@/lib/auction";
import { collectAllListings } from "@/lib/boe/collectListings";
import { DEFAULT_PAGE_SIZE, sleep } from "@/lib/boe/constants";
import { fetchAuctionDetail } from "@/lib/boe/fetchAuctionDetail";
import { fetchListings } from "@/lib/boe/fetchListings";
import { normalizeAuctionData } from "@/lib/boe/normalize";
import { parseAuction } from "@/lib/boe/parseAuction";
import type { BoeListingPreview } from "@/lib/boe/types";
import { SyncStatus } from "@prisma/client";

export interface SyncOptions {
  maxPages?: number;
  pageSize?: number;
  maxItems?: number;
  provinceCode?: string;
  updateExisting?: boolean;
  requestDelayMs?: number;
  /** Fetch every BOE results page before importing. */
  fullSync?: boolean;
  /** Delete local listings that no longer appear in BOE active search. */
  reconcile?: boolean;
}

export interface SyncResult {
  syncId: string;
  mode: "incremental" | "full";
  discovered: number;
  created: number;
  updated: number;
  skipped: number;
  removed: number;
  pagesProcessed: number;
  totalAvailable: number | null;
  errors: string[];
}

async function upsertListing(
  normalized: NonNullable<ReturnType<typeof normalizeAuctionData>>,
) {
  await prisma.auction.upsert({
    where: { boeReference: normalized.auction.boeReference },
    create: {
      ...normalized.auction,
      property: {
        create: {
          ...normalized.property,
          images: [],
        },
      },
    },
    update: {
      ...normalized.auction,
      property: {
        update: normalized.property,
      },
    },
  });
}

async function processListing(
  listing: BoeListingPreview,
  updateExisting: boolean,
): Promise<"created" | "updated" | "skipped" | "removed"> {
  const existing = await prisma.auction.findUnique({
    where: { boeReference: listing.idSub },
    select: { propertyId: true },
  });

  if (existing && !updateExisting) {
    return "skipped";
  }

  const { generalHtml, bienesHtml, sourceUrl } = await fetchAuctionDetail(
    listing.idSub,
    listing.idBus,
  );

  const raw = parseAuction(generalHtml, bienesHtml, sourceUrl, {
    idSub: listing.idSub,
    title: listing.title,
    summary: listing.summary,
  });

  const normalized = normalizeAuctionData(raw);
  if (!normalized) {
    return "skipped";
  }

  if (isAuctionExpired(normalized.auction.endDate)) {
    if (existing) {
      await prisma.property.delete({ where: { id: existing.propertyId } });
      return "removed";
    }
    return "skipped";
  }

  if (existing && !updateExisting) {
    return "skipped";
  }

  await upsertListing(normalized);
  return existing ? "updated" : "created";
}

async function removeExpiredListings(now = new Date()): Promise<number> {
  const expired = await prisma.property.findMany({
    where: {
      auction: {
        endDate: { lt: now },
      },
    },
    select: { id: true },
  });

  if (expired.length === 0) {
    return 0;
  }

  const result = await prisma.property.deleteMany({
    where: { id: { in: expired.map((item) => item.id) } },
  });

  return result.count;
}

async function removeStaleListings(activeReferences: Set<string>): Promise<number> {
  if (activeReferences.size === 0) {
    return 0;
  }

  const stale = await prisma.property.findMany({
    where: {
      auction: {
        boeReference: {
          notIn: Array.from(activeReferences),
        },
      },
    },
    select: { id: true },
  });

  if (stale.length === 0) {
    return 0;
  }

  const result = await prisma.property.deleteMany({
    where: { id: { in: stale.map((item) => item.id) } },
  });

  return result.count;
}

async function runIncrementalSync(
  options: Required<
    Pick<
      SyncOptions,
      | "maxPages"
      | "pageSize"
      | "maxItems"
      | "updateExisting"
      | "requestDelayMs"
    >
  > & {
    provinceCode?: string;
  },
): Promise<{
  discovered: number;
  created: number;
  updated: number;
  skipped: number;
  removed: number;
  pagesProcessed: number;
  totalAvailable: number | null;
  errors: string[];
  activeReferences: Set<string>;
}> {
  const errors: string[] = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;
  let removed = 0;
  let discovered = 0;
  let pagesProcessed = 0;
  let totalAvailable: number | null = null;
  let searchId: string | undefined;
  let processed = 0;
  const activeReferences = new Set<string>();

  for (
    let page = 1;
    page <= options.maxPages && processed < options.maxItems;
    page += 1
  ) {
    const searchPage = await fetchListings({
      page,
      pageSize: options.pageSize,
      provinceCode: options.provinceCode,
      searchId,
    });

    pagesProcessed += 1;
    searchId = searchPage.searchId ?? searchId;
    totalAvailable = searchPage.totalResults ?? totalAvailable;
    discovered += searchPage.listings.length;

    if (searchPage.listings.length === 0) {
      break;
    }

    for (const listing of searchPage.listings) {
      if (processed >= options.maxItems) break;

      activeReferences.add(listing.idSub);

      try {
        const result = await processListing(listing, options.updateExisting);
        if (result === "created") created += 1;
        if (result === "updated") updated += 1;
        if (result === "skipped") skipped += 1;
        if (result === "removed") removed += 1;
        processed += 1;
      } catch (error) {
        errors.push(
          `${listing.idSub}: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
        processed += 1;
      }

      if (options.requestDelayMs > 0) {
        await sleep(options.requestDelayMs);
      }
    }

    if (!searchPage.hasMore) {
      break;
    }
  }

  return {
    discovered,
    created,
    updated,
    skipped,
    removed,
    pagesProcessed,
    totalAvailable,
    errors,
    activeReferences,
  };
}

async function runFullSync(
  options: Required<
    Pick<SyncOptions, "pageSize" | "updateExisting" | "requestDelayMs">
  > & {
    provinceCode?: string;
  },
): Promise<{
  discovered: number;
  created: number;
  updated: number;
  skipped: number;
  removed: number;
  pagesProcessed: number;
  totalAvailable: number | null;
  errors: string[];
  activeReferences: Set<string>;
}> {
  const { listings, pagesProcessed, totalAvailable } = await collectAllListings(
    {
      pageSize: options.pageSize,
      provinceCode: options.provinceCode,
    },
  );

  const activeReferences = new Set(listings.map((listing) => listing.idSub));
  const errors: string[] = [];
  let created = 0;
  let updated = 0;
  let skipped = 0;
  let removed = 0;

  for (const listing of listings) {
    try {
      const result = await processListing(listing, options.updateExisting);
      if (result === "created") created += 1;
      if (result === "updated") updated += 1;
      if (result === "skipped") skipped += 1;
      if (result === "removed") removed += 1;
    } catch (error) {
      errors.push(
        `${listing.idSub}: ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    }

    if (options.requestDelayMs > 0) {
      await sleep(options.requestDelayMs);
    }
  }

  return {
    discovered: listings.length,
    created,
    updated,
    skipped,
    removed,
    pagesProcessed,
    totalAvailable,
    errors,
    activeReferences,
  };
}

export async function syncBoeAuctions(
  options: SyncOptions = {},
): Promise<SyncResult> {
  const fullSync = options.fullSync ?? false;
  const reconcile = options.reconcile ?? fullSync;

  if (reconcile && !fullSync) {
    throw new Error(
      "Reconciliation requires fullSync to avoid deleting listings outside the imported page range.",
    );
  }
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const maxPages = options.maxPages ?? 3;
  const maxItems = options.maxItems ?? maxPages * pageSize;
  const requestDelayMs = options.requestDelayMs ?? 250;
  const updateExisting = options.updateExisting ?? fullSync;

  const syncRecord = await prisma.sourceSync.create({
    data: {
      status: SyncStatus.RUNNING,
      totalFetched: 0,
    },
  });

  try {
    const result = fullSync
      ? await runFullSync({
          pageSize,
          provinceCode: options.provinceCode,
          updateExisting,
          requestDelayMs,
        })
      : await runIncrementalSync({
          maxPages,
          pageSize,
          maxItems,
          provinceCode: options.provinceCode,
          updateExisting,
          requestDelayMs,
        });

    let removed = result.removed + (await removeExpiredListings());

    if (reconcile) {
      removed += await removeStaleListings(result.activeReferences);
    }

    await prisma.sourceSync.update({
      where: { id: syncRecord.id },
      data: {
        status: SyncStatus.SUCCESS,
        totalFetched: result.created + result.updated,
        lastSyncDate: new Date(),
      },
    });

    return {
      syncId: syncRecord.id,
      mode: fullSync ? "full" : "incremental",
      discovered: result.discovered,
      created: result.created,
      updated: result.updated,
      skipped: result.skipped,
      removed,
      pagesProcessed: result.pagesProcessed,
      totalAvailable: result.totalAvailable,
      errors: result.errors,
    };
  } catch (error) {
    await prisma.sourceSync.update({
      where: { id: syncRecord.id },
      data: {
        status: SyncStatus.FAILED,
        lastSyncDate: new Date(),
      },
    });
    throw error;
  }
}

/** Daily job: full BOE import, refresh existing rows, remove delisted ones. */
export async function runDailyBoeSync(
  options: Pick<SyncOptions, "provinceCode" | "requestDelayMs"> = {},
): Promise<SyncResult> {
  return syncBoeAuctions({
    fullSync: true,
    reconcile: true,
    updateExisting: true,
    pageSize: DEFAULT_PAGE_SIZE,
    requestDelayMs: options.requestDelayMs ?? 200,
    provinceCode: options.provinceCode,
  });
}
