import { buildDetailUrl, fetchBoeHtml } from "./http";

export async function fetchAuctionDetail(
  idSub: string,
  idBus: string,
): Promise<{
  generalHtml: string;
  bienesHtml: string;
  sourceUrl: string;
}> {
  const [generalHtml, bienesHtml] = await Promise.all([
    fetchBoeHtml(buildDetailUrl(idSub, idBus, 1)),
    fetchBoeHtml(buildDetailUrl(idSub, idBus, 3)),
  ]);

  return {
    generalHtml,
    bienesHtml,
    sourceUrl: buildDetailUrl(idSub, idBus, 1),
  };
}
