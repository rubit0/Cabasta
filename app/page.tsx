import { AppHeader } from "@/components/AppHeader";
import { PropertyCard } from "@/components/PropertyCard";
import { PropertyExplorer } from "@/components/PropertyExplorer";
import { PropertyFilters } from "@/components/PropertyFilters";
import { toMapProperty } from "@/lib/coordinates";
import {
  getProperties,
  getProvinces,
  parsePropertyFilters,
  serializeProperty,
} from "@/lib/properties";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    type?: string;
    province?: string;
    minPrice?: string;
    maxPrice?: string;
    view?: string;
  }>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const isGridView = params.view === "grid";
  const urlParams = new URLSearchParams();

  if (params.type) urlParams.set("type", params.type);
  if (isGridView && params.province) urlParams.set("province", params.province);
  if (params.minPrice) urlParams.set("minPrice", params.minPrice);
  if (params.maxPrice) urlParams.set("maxPrice", params.maxPrice);
  if (!isGridView) urlParams.set("view", "map");

  const filters = parsePropertyFilters(urlParams);
  if (!isGridView) {
    filters.province = undefined;
  }

  const [properties, provinces] = await Promise.all([
    getProperties(filters),
    isGridView ? getProvinces() : Promise.resolve([]),
  ]);

  const mapProperties = properties.map((property) => toMapProperty(property));
  const explorerProperties = properties.map(serializeProperty);

  if (isGridView) {
    return (
      <div className="min-h-full bg-zinc-50">
        <AppHeader
          currentView="grid"
          searchParams={params}
          totalCount={properties.length}
        />

        <main className="mx-auto max-w-6xl px-4 py-8">
          <section className="mb-8">
            <PropertyFilters
              provinces={provinces}
              currentType={filters.type}
              currentProvince={filters.province}
            />
          </section>

          {properties.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
              <p className="text-zinc-600">
                No hay propiedades con estos filtros.
              </p>
            </div>
          ) : (
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <PropertyCard key={property.id} property={property} />
              ))}
            </section>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-zinc-100">
      <AppHeader currentView="map" searchParams={params} />

      {properties.length === 0 ? (
        <main className="mx-auto w-full max-w-lg flex-1 p-8">
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-10 text-center">
            <p className="mb-6 text-zinc-600">
              No hay propiedades con estos filtros.
            </p>
            <PropertyFilters
              currentType={filters.type}
              currentView="map"
              variant="sidebar"
            />
          </div>
        </main>
      ) : (
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <PropertyExplorer
          properties={explorerProperties}
          mapProperties={mapProperties}
          currentType={filters.type}
        />
        </div>
      )}
    </div>
  );
}
