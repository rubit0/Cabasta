const LISTING_FILTER_KEYS = [
  "view",
  "type",
  "province",
  "minPrice",
  "maxPrice",
] as const;

export function buildListingReturnQuery(
  searchParams: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  params.set("view", "grid");

  for (const key of LISTING_FILTER_KEYS) {
    if (key === "view") continue;
    const value = searchParams[key];
    if (value) params.set(key, value);
  }

  return params.toString();
}

export function buildListingHomeHref(
  searchParams: Record<string, string | undefined>,
): string {
  return `/?${buildListingReturnQuery(searchParams)}`;
}

export function buildPropertyDetailHref(
  id: string,
  searchParams: Record<string, string | undefined>,
): string {
  return `/property/${id}?${buildListingReturnQuery(searchParams)}`;
}

export function buildBackHrefFromDetailSearchParams(
  searchParams: Record<string, string | undefined>,
): string {
  if (searchParams.view === "grid") {
    return buildListingHomeHref(searchParams);
  }

  return "/";
}
