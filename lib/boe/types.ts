export interface RawAuctionData {
  title: string;
  boeReference: string;
  description: string;
  rawLocation: string;
  startDate: Date | null;
  endDate: Date | null;
  startingPrice: number | null;
  estimatedValue: number | null;
  sourceUrl: string;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
}

export interface BoeListingPreview {
  idSub: string;
  idBus: string;
  title: string;
  authority: string;
  statusText: string;
  summary: string;
  sourceUrl: string;
}

export interface BoeSearchPage {
  listings: BoeListingPreview[];
  searchId: string | null;
  page: number;
  pageSize: number;
  totalResults: number | null;
  hasMore: boolean;
}

export interface NormalizedProperty {
  title: string;
  description: string | null;
  type: "HOUSE" | "APARTMENT" | "LAND" | "OTHER";
  address: string;
  city: string;
  province: string;
  postalCode: string | null;
  sourceUrl: string;
}

export interface NormalizedAuction {
  startDate: Date;
  endDate: Date;
  startingPrice: number;
  estimatedValue: number | null;
  status: "SCHEDULED" | "ACTIVE" | "FINISHED";
  boeReference: string;
}

export interface NormalizedListing {
  property: NormalizedProperty;
  auction: NormalizedAuction;
}
