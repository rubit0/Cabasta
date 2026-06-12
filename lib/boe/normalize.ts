import { isAuctionExpired } from "@/lib/auction";
import type {
  NormalizedAuction,
  NormalizedListing,
  NormalizedProperty,
  RawAuctionData,
} from "./types";

export function parsePrice(raw: string | null | undefined): number | null {
  if (!raw) return null;

  const cleaned = raw
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const value = parseFloat(cleaned);
  return Number.isNaN(value) ? null : value;
}

export function classifyPropertyType(
  text: string,
): NormalizedProperty["type"] {
  const lower = text.toLowerCase();

  if (lower.includes("chalet") || lower.includes("casa")) {
    return "HOUSE";
  }
  if (
    lower.includes("piso") ||
    lower.includes("apartamento") ||
    lower.includes("vivienda en planta")
  ) {
    return "APARTMENT";
  }
  if (lower.includes("vivienda")) {
    return "APARTMENT";
  }
  if (
    lower.includes("solar") ||
    lower.includes("finca rústica") ||
    lower.includes("finca rustica") ||
    lower.includes("terreno") ||
    lower.includes("parcela")
  ) {
    return "LAND";
  }

  return "OTHER";
}

export function parseLocation(rawLocation: string): {
  address: string;
  city: string;
  province: string;
  postalCode: string | null;
} {
  const trimmed = rawLocation.trim();
  if (!trimmed) {
    return {
      address: "Ubicación no disponible",
      city: "Desconocido",
      province: "Desconocido",
      postalCode: null,
    };
  }

  const postalMatch = trimmed.match(/\b(\d{5})\b/);
  const postalCode = postalMatch?.[1] ?? null;

  const parts = trimmed
    .split(/[,;]/)
    .map((part) => part.trim())
    .filter(Boolean);

  const province =
    parts.length >= 2 ? parts[parts.length - 1] : "Desconocido";
  const city =
    parts.length >= 3 ? parts[parts.length - 2] : parts[0] ?? "Desconocido";
  const address = parts[0] ?? trimmed;

  return { address, city, province, postalCode };
}

export function deriveAuctionStatus(
  startDate: Date,
  endDate: Date,
  now = new Date(),
): NormalizedAuction["status"] {
  if (isAuctionExpired(endDate, now)) return "FINISHED";
  if (now < startDate) return "SCHEDULED";
  return "ACTIVE";
}

export function normalizeAuctionData(
  raw: RawAuctionData,
): NormalizedListing | null {
  const combinedText = `${raw.title} ${raw.description} ${raw.rawLocation}`;
  const parsedLocation = parseLocation(raw.rawLocation);

  const startDate =
    raw.startDate ?? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const endDate =
    raw.endDate ?? new Date(startDate.getTime() + 20 * 24 * 60 * 60 * 1000);
  const startingPrice = raw.startingPrice ?? 0;

  const property: NormalizedProperty = {
    title: raw.title,
    description: raw.description || null,
    type: classifyPropertyType(combinedText),
    address: parsedLocation.address,
    city: raw.city?.trim() || parsedLocation.city,
    province: raw.province?.trim() || parsedLocation.province,
    postalCode: raw.postalCode ?? parsedLocation.postalCode,
    sourceUrl: raw.sourceUrl,
  };

  const auction: NormalizedAuction = {
    startDate,
    endDate,
    startingPrice,
    estimatedValue: raw.estimatedValue,
    status: deriveAuctionStatus(startDate, endDate),
    boeReference: raw.boeReference,
  };

  if (!raw.boeReference || raw.boeReference.startsWith("unknown-")) {
    return null;
  }

  return { property, auction };
}
