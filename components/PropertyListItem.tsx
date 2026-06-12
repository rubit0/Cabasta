import { AuctionDaysPill } from "@/components/AuctionDaysPill";
import { PropertyTypeVisual } from "@/components/PropertyTypeVisual";
import type { ExplorerProperty } from "@/lib/explorer-types";
import { formatPrice } from "@/lib/property-labels";

interface PropertyListItemProps {
  property: ExplorerProperty;
  isActive?: boolean;
  isDetailOpen?: boolean;
  onSelect?: () => void;
}

export function PropertyListItem({
  property,
  isActive = false,
  isDetailOpen = false,
  onSelect,
}: PropertyListItemProps) {
  const price = property.auction?.startingPrice ?? null;
  const highlighted = isActive || isDetailOpen;

  return (
    <article
      id={`property-${property.id}`}
      onClick={onSelect}
      className={`cursor-pointer rounded-lg border bg-white transition ${
        highlighted
          ? "border-emerald-500 ring-2 ring-emerald-100"
          : "border-zinc-200 hover:border-emerald-300"
      }`}
    >
      <div className="flex gap-2.5 p-2.5">
        <PropertyTypeVisual type={property.type} size="xs" />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900">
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
      </div>
    </article>
  );
}
