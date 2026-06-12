import type { BoeListingPreview } from "./types";
import { DEFAULT_PAGE_SIZE, sleep } from "./constants";
import { fetchListings, type ListingSearchOptions } from "./fetchListings";

export interface CollectListingsOptions {
  pageSize?: number;
  provinceCode?: string;
  maxPages?: number;
}

export async function collectAllListings(
  options: CollectListingsOptions = {},
): Promise<{
  listings: BoeListingPreview[];
  pagesProcessed: number;
  totalAvailable: number | null;
}> {
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const listings: BoeListingPreview[] = [];
  const seen = new Set<string>();
  let searchId: string | undefined;
  let page = 1;
  let pagesProcessed = 0;
  let totalAvailable: number | null = null;
  let hasMore = true;

  while (hasMore) {
    if (options.maxPages && page > options.maxPages) {
      break;
    }

    const searchPage = await fetchListings({
      page,
      pageSize,
      provinceCode: options.provinceCode,
      searchId,
    } satisfies ListingSearchOptions);

    pagesProcessed += 1;
    searchId = searchPage.searchId ?? searchId;
    totalAvailable = searchPage.totalResults ?? totalAvailable;

    for (const listing of searchPage.listings) {
      if (seen.has(listing.idSub)) continue;
      seen.add(listing.idSub);
      listings.push(listing);
    }

    hasMore =
      searchPage.hasMore &&
      searchPage.listings.length > 0 &&
      listings.length < (totalAvailable ?? Infinity);

    if (!hasMore) {
      break;
    }

    page += 1;
    await sleep(150);
  }

  return { listings, pagesProcessed, totalAvailable };
}
