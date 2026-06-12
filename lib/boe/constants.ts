export const BOE_BASE_URL = "https://subastas.boe.es";

export const BOE_FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; Cabasta/0.1; +https://github.com/cabasta)",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "es-ES,es;q=0.9",
} as const;

/** Active property auctions (inmuebles) currently being held. */
export const DEFAULT_SEARCH_PARAMS = {
  "campo[2]": "SUBASTA.ESTADO.CODIGO",
  "dato[2]": "EJ",
  "campo[3]": "BIEN.TIPO",
  "dato[3]": "I",
  page_hits: "50",
  "sort_field[0]": "SUBASTA.FECHA_FIN",
  "sort_order[0]": "desc",
  accion: "Buscar",
} as const;

export const DEFAULT_PAGE_SIZE = 50;

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
