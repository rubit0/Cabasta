import Link from "next/link";
import { notFound } from "next/navigation";
import { PropertyDetailContent } from "@/components/PropertyDetailContent";
import { getPropertyById, serializeProperty } from "@/lib/properties";

export const dynamic = "force-dynamic";

interface PropertyPageProps {
  params: Promise<{ id: string }>;
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { id } = await params;
  const property = await getPropertyById(id);

  if (!property) {
    notFound();
  }

  const serialized = serializeProperty(property);

  return (
    <div className="min-h-full bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-4xl items-center px-4 py-4">
          <Link
            href="/"
            className="text-sm font-medium text-emerald-700 hover:underline"
          >
            ← Volver al listado
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
          <PropertyDetailContent property={serialized} />
        </div>
      </main>
    </div>
  );
}
