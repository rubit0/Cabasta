import {
  formatPrice,
  STATUS_LABELS,
  TYPE_LABELS,
} from "@/components/PropertyCard";
import type { ExplorerProperty } from "@/lib/explorer-types";

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export function PropertyDetailContent({
  property,
}: {
  property: ExplorerProperty;
}) {
  const auction = property.auction;

  return (
    <>
      <div className="border-b border-zinc-100 bg-gradient-to-r from-emerald-50 to-zinc-50 px-5 py-5">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm">
            {TYPE_LABELS[property.type]}
          </span>
          {auction && (
            <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-zinc-600 shadow-sm">
              {STATUS_LABELS[auction.status]}
            </span>
          )}
        </div>
        <h2 className="text-xl font-bold text-zinc-900">{property.title}</h2>
        <p className="mt-2 text-sm text-zinc-600">
          {property.address}, {property.city}, {property.province}
          {property.postalCode ? ` (${property.postalCode})` : ""}
        </p>
      </div>

      <div className="space-y-5 overflow-y-auto px-5 py-5">
        <section>
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">
            Descripción
          </h3>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700">
            {property.description || "Sin descripción disponible."}
          </p>
        </section>

        {auction && (
          <section className="rounded-lg border border-zinc-200 p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-500">
              Subasta
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Precio de salida</dt>
                <dd className="font-semibold text-zinc-900">
                  {formatPrice(auction.startingPrice)}
                </dd>
              </div>
              {auction.estimatedValue !== null && (
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Tasación</dt>
                  <dd className="text-zinc-900">
                    {formatPrice(auction.estimatedValue)}
                  </dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Inicio</dt>
                <dd className="text-zinc-900">
                  {formatDate(auction.startDate)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Fin</dt>
                <dd className="text-zinc-900">{formatDate(auction.endDate)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-zinc-500">Referencia BOE</dt>
                <dd className="font-mono text-xs text-zinc-900">
                  {auction.boeReference}
                </dd>
              </div>
            </dl>
          </section>
        )}

        <a
          href={property.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700"
        >
          Ver subasta oficial en BOE
        </a>
      </div>
    </>
  );
}
