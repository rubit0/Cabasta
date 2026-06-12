export function isAuctionExpired(
  endDate: Date | string,
  now = new Date(),
): boolean {
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return false;
  return now.getTime() > end.getTime();
}

export function getAuctionDaysRemaining(
  endDate: Date | string,
  now = new Date(),
): number | null {
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return null;

  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const endDay = new Date(end);
  endDay.setHours(0, 0, 0, 0);

  const diffDays = Math.round(
    (endDay.getTime() - startOfToday.getTime()) / 86_400_000,
  );

  if (diffDays < 0) return null;
  return diffDays;
}

export function formatAuctionDaysRemaining(
  endDate: Date | string,
  now = new Date(),
): string | null {
  const diffDays = getAuctionDaysRemaining(endDate, now);
  if (diffDays === null) return null;
  if (diffDays === 0) return "Finaliza hoy";
  if (diffDays === 1) return "1 día restante";
  return `${diffDays} días restantes`;
}

export function formatAuctionDate(value: Date | string): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}
