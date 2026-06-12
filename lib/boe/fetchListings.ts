import type { BoeListingPreview, BoeSearchPage } from "./types";
import {
  BOE_BASE_URL,
  DEFAULT_PAGE_SIZE,
  DEFAULT_SEARCH_PARAMS,
} from "./constants";
import { fetchBoeHtml } from "./http";

export interface ListingSearchOptions {
  page?: number;
  pageSize?: number;
  provinceCode?: string;
  searchId?: string;
}

function buildInitialSearchUrl(options: ListingSearchOptions): string {
  const params = new URLSearchParams(
    DEFAULT_SEARCH_PARAMS as unknown as Record<string, string>,
  );

  params.set("page_hits", String(options.pageSize ?? DEFAULT_PAGE_SIZE));

  if (options.provinceCode) {
    params.set("campo[8]", "BIEN.COD_PROVINCIA");
    params.set("dato[8]", options.provinceCode);
  }

  return `${BOE_BASE_URL}/subastas_ava.php?${params.toString()}`;
}

function buildPagedSearchUrl(searchId: string, page: number, pageSize: number) {
  const offset = (page - 1) * pageSize;
  const params = new URLSearchParams({
    accion: "Mas",
    id_busqueda: `${searchId},-${offset}-${pageSize}`,
  });

  return `${BOE_BASE_URL}/subastas_ava.php?${params.toString()}`;
}

function decodeBasicHtml(text: string): string {
  return text
    .replace(/&#x([0-9A-Fa-f]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16)),
    )
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function stripTags(text: string): string {
  return decodeBasicHtml(text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

function extractSearchId(html: string): string | null {
  const match = html.match(/id_busqueda=([^"'&]+)/i);
  return match?.[1]?.split(",")[0] ?? null;
}

function extractTotalResults(html: string): number | null {
  const match = html.match(/Resultados\s+\d+\s+a\s+\d+\s+de\s+([\d.]+)/i);
  if (!match) return null;
  return Number(match[1].replace(/\./g, ""));
}

export function parseListingPage(html: string): BoeListingPreview[] {
  const listings: BoeListingPreview[] = [];
  const blockPattern =
    /<li class="resultado-busqueda">([\s\S]*?)<\/li>/gi;

  let match: RegExpExecArray | null;
  while ((match = blockPattern.exec(html)) !== null) {
    const block = match[1];
    const linkMatch = block.match(
      /detalleSubasta\.php\?idSub=([^&"']+)(?:&amp;|&)idBus=([^"'&]+)/i,
    );

    if (!linkMatch) continue;

    const idSub = decodeBasicHtml(linkMatch[1]);
    const idBus = decodeBasicHtml(linkMatch[2]);
    const title =
      stripTags(block.match(/<h3>([\s\S]*?)<\/h3>/i)?.[1] ?? "") ||
      `Subasta ${idSub}`;
    const authority = stripTags(
      block.match(/<h4>([\s\S]*?)<\/h4>/i)?.[1] ?? "",
    );
    const paragraphs = [...block.matchAll(/<p>([\s\S]*?)<\/p>/gi)].map(
      (item) => stripTags(item[1]),
    );
    const statusText = paragraphs[0] ?? "";
    const summary = paragraphs[1] ?? paragraphs[0] ?? "";

    listings.push({
      idSub,
      idBus,
      title,
      authority,
      statusText,
      summary,
      sourceUrl: `${BOE_BASE_URL}/detalleSubasta.php?idSub=${encodeURIComponent(idSub)}&idBus=${encodeURIComponent(idBus)}`,
    });
  }

  return listings;
}

export async function fetchListings(
  options: ListingSearchOptions = {},
): Promise<BoeSearchPage> {
  const page = options.page ?? 1;
  const pageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;

  let url: string;
  if (page === 1 || !options.searchId) {
    url = buildInitialSearchUrl({ ...options, pageSize });
  } else {
    url = buildPagedSearchUrl(options.searchId, page, pageSize);
  }

  const html = await fetchBoeHtml(url);
  const listings = parseListingPage(html);
  const searchId = extractSearchId(html) ?? options.searchId ?? null;
  const totalResults = extractTotalResults(html);

  return {
    listings,
    searchId,
    page,
    pageSize,
    totalResults,
    hasMore:
      totalResults !== null
        ? page * pageSize < totalResults
        : listings.length === pageSize,
  };
}

export { BOE_BASE_URL };
