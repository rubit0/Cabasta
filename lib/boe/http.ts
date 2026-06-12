import { BOE_BASE_URL, BOE_FETCH_HEADERS } from "./constants";

export async function fetchBoeHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: BOE_FETCH_HEADERS,
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`BOE request failed (${response.status}): ${url}`);
  }

  return response.text();
}

export function buildDetailUrl(idSub: string, idBus: string, ver = 1): string {
  const params = new URLSearchParams({
    idSub,
    idBus,
    ver: String(ver),
  });

  return `${BOE_BASE_URL}/detalleSubasta.php?${params.toString()}`;
}

export { BOE_BASE_URL };
