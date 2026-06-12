import Link from "next/link";
import type { Auction, Property } from "@prisma/client";
import { AuctionDaysPill } from "@/components/AuctionDaysPill";
import { PropertyTypeVisual } from "@/components/PropertyTypeVisual";
import { buildPropertyDetailHref } from "@/lib/home-url";
import { formatPrice } from "@/lib/property-labels";

type PropertyWithAuction = Property & { auction: Auction | null };

export function PropertyCard({
  property,
  searchParams = {},
}: {
  property: PropertyWithAuction;
  searchParams?: Record<string, string | undefined>;
}) {
  const price = property.auction?.startingPrice
    ? Number(property.auction.startingPrice)
    : null;

  return (
    <Link
      href={buildPropertyDetailHref(property.id, searchParams)}
      className="group flex gap-3 rounded-lg border border-zinc-200 bg-white p-2.5 transition hover:border-emerald-300 hover:shadow-sm"
    >
      <PropertyTypeVisual type={property.type} size="xs" />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:text-emerald-700">
            {property.title}
          </h2>
          {property.auction && (
            <AuctionDaysPill endDate={property.auction.endDate} />
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-xs text-zinc-600">
            {property.city}, {property.province}
          </p>
          {price !== null && (
            <p className="shrink-0 text-sm font-bold text-zinc-900">
              {formatPrice(price)}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}

export { formatPrice, TYPE_LABELS } from "@/lib/property-labels";
