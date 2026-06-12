import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyDetailContent } from "@/components/PropertyDetailContent";
import { buildBackHrefFromDetailSearchParams } from "@/lib/home-url";
import { getPropertyById, serializeProperty } from "@/lib/properties";

export const dynamic = "force-dynamic";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    view?: string;
    type?: string;
    province?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function PropertyPage({
  params,
  searchParams,
}: PropertyPageProps) {
  const { id } = await params;
  const query = await searchParams;
  const property = await getPropertyById(id);

  if (!property) {
    notFound();
  }

  const serialized = serializeProperty(property);
  const backHref = buildBackHrefFromDetailSearchParams(query);

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-zinc-50">
      <header className="shrink-0 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center px-4 py-4">
          <Link
            href={backHref}
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Volver al listado
          </Link>
        </div>
      </header>

      <main className="mx-auto min-h-0 w-full max-w-4xl flex-1 overflow-y-auto overscroll-contain px-4 py-8">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <PropertyDetailContent property={serialized} />
        </div>
      </main>
    </div>
  );
}
