import {
  formatPrice,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/components/PropertyCard";
import type { ExplorerProperty } from "@/lib/explorer-types";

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
      <div className="flex gap-3 p-3">
        <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-emerald-50 to-zinc-100">
          <span className="text-center text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
            {TYPE_LABELS[property.type]}
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-start justify-between gap-2">
            <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-zinc-900">
              {property.title}
            </h2>
            {property.auction && (
              <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] text-zinc-600">
                {STATUS_LABELS[property.auction.status]}
              </span>
            )}
          </div>

          <p className="truncate text-xs text-zinc-600">
            {property.city}, {property.province}
          </p>

          {price !== null && (
            <p className="mt-1 text-base font-bold text-zinc-900">
              {formatPrice(price)}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
