import Link from "next/link";
import type { Property, Auction } from "@prisma/client";

type PropertyWithAuction = Property & { auction: Auction | null };

const TYPE_LABELS: Record<Property["type"], string> = {
  HOUSE: "Casa",
  APARTMENT: "Piso",
  LAND: "Terreno",
  OTHER: "Otro",
};

const STATUS_LABELS: Record<Auction["status"], string> = {
  SCHEDULED: "Programada",
  ACTIVE: "Activa",
  FINISHED: "Finalizada",
};

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function PropertyCard({ property }: { property: PropertyWithAuction }) {
  const price = property.auction?.startingPrice
    ? Number(property.auction.startingPrice)
    : null;

  return (
    <Link
      href={`/property/${property.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow-md"
    >
      <div className="flex h-40 items-center justify-center bg-gradient-to-br from-emerald-50 to-zinc-100">
        <span className="text-sm font-medium uppercase tracking-wide text-emerald-700">
          {TYPE_LABELS[property.type]}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="line-clamp-2 text-base font-semibold text-zinc-900 group-hover:text-emerald-700">
            {property.title}
          </h2>
          {property.auction && (
            <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-xs text-zinc-600">
              {STATUS_LABELS[property.auction.status]}
            </span>
          )}
        </div>

        <p className="text-sm text-zinc-600">
          {property.city}, {property.province}
        </p>

        {price !== null && (
          <p className="mt-auto text-lg font-bold text-zinc-900">
            {formatPrice(price)}
          </p>
        )}
      </div>
    </Link>
  );
}

export { formatPrice, TYPE_LABELS, STATUS_LABELS };
