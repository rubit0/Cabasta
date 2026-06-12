import type { RawAuctionData } from "./types";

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

function parseTableValue(html: string, label: string): string | null {
  const pattern = new RegExp(
    `<th>${label}[^<]*</th>\\s*<td>([\\s\\S]*?)</td>`,
    "i",
  );
  const match = html.match(pattern);
  return match ? stripTags(match[1]) : null;
}

function parseIsoDate(raw: string | null): Date | null {
  if (!raw) return null;

  const isoMatch = raw.match(
    /ISO:\s*(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2})/i,
  );
  if (isoMatch) {
    const parsed = new Date(isoMatch[1]);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  const ddmmyyyy = raw.match(
    /(\d{2})-(\d{2})-(\d{4})(?:\s+(\d{2}):(\d{2}):(\d{2}))?/,
  );
  if (ddmmyyyy) {
    const [, day, month, year, hour = "0", minute = "0", second = "0"] =
      ddmmyyyy;
    return new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hour),
      Number(minute),
      Number(second),
    );
  }

  return null;
}

function parseSpanishPrice(raw: string | null): number | null {
  if (!raw) return null;

  const cleaned = raw
    .replace(/[^\d,.-]/g, "")
    .replace(/\./g, "")
    .replace(",", ".");

  const value = parseFloat(cleaned);
  return Number.isNaN(value) ? null : value;
}

function parseBienBlock(bienesHtml: string): {
  description: string;
  address: string;
  city: string;
  province: string;
  postalCode: string | null;
} {
  const blockMatch = bienesHtml.match(
    /<h4>Bien\s+\d+[^<]*<\/h4>([\s\S]*?)(?:<h4>Bien\s+\d+|<div class="bloqueBotones">)/i,
  );
  const block = blockMatch?.[1] ?? bienesHtml;

  return {
    description: parseTableValue(block, "Descripción") ?? "",
    address: parseTableValue(block, "Dirección") ?? "",
    city: parseTableValue(block, "Localidad") ?? "",
    province: parseTableValue(block, "Provincia") ?? "",
    postalCode: parseTableValue(block, "Código Postal"),
  };
}

export function parseAuction(
  generalHtml: string,
  bienesHtml: string,
  sourceUrl: string,
  fallback?: {
    title?: string;
    summary?: string;
    idSub?: string;
  },
): RawAuctionData {
  const general = decodeBasicHtml(generalHtml);
  const bienes = decodeBasicHtml(bienesHtml);

  const idSub =
    fallback?.idSub ??
    sourceUrl.match(/idSub=([^&]+)/)?.[1] ??
    parseTableValue(general, "Identificador") ??
    "";

  const title =
    stripTags(general.match(/<h2>([\s\S]*?)<\/h2>/i)?.[1] ?? "") ||
    fallback?.title ||
    `Subasta ${idSub}`;

  const bien = parseBienBlock(bienes);
  const summary = fallback?.summary ?? "";

  const rawLocation = [
    bien.address,
    bien.postalCode,
    bien.city,
    bien.province,
  ]
    .filter(Boolean)
    .join(", ");

  const locationFallback = summary || rawLocation;

  return {
    title,
    boeReference: idSub,
    description: bien.description || summary,
    rawLocation: rawLocation || locationFallback,
    startDate: parseIsoDate(parseTableValue(general, "Fecha de inicio")),
    endDate: parseIsoDate(parseTableValue(general, "Fecha de conclusión")),
    startingPrice: parseSpanishPrice(parseTableValue(general, "Valor subasta")),
    estimatedValue: parseSpanishPrice(parseTableValue(general, "Tasación")),
    sourceUrl,
    city: bien.city || null,
    province: bien.province || null,
    postalCode: bien.postalCode,
  };
}

export { parseTableValue, stripTags };
