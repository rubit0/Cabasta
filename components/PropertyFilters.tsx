"use client";

import { PropertyType } from "@prisma/client";

const TYPE_OPTIONS: { value: PropertyType | ""; label: string }[] = [
  { value: "", label: "Todos los tipos" },
  { value: "APARTMENT", label: "Piso" },
  { value: "HOUSE", label: "Casa" },
  { value: "LAND", label: "Terreno" },
  { value: "OTHER", label: "Otro" },
];

interface PropertyFiltersProps {
  provinces?: string[];
  currentType?: PropertyType;
  currentProvince?: string;
  currentView?: "grid" | "map";
  variant?: "default" | "sidebar";
}

export function PropertyFilters({
  provinces = [],
  currentType,
  currentProvince,
  currentView,
  variant = "default",
}: PropertyFiltersProps) {
  const isSidebar = variant === "sidebar";
  const isMapView = currentView === "map";

  const typeSelect = (
    <select
      name="type"
      defaultValue={currentType ?? ""}
      aria-label="Tipo de propiedad"
      onChange={
        isMapView
          ? (event) => {
              event.currentTarget.form?.requestSubmit();
            }
          : undefined
      }
      className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900"
    >
      {TYPE_OPTIONS.map((option) => (
        <option key={option.label} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );

  return (
    <form
      action="/"
      method="get"
      className={
        isSidebar
          ? "flex flex-col gap-3"
          : "grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:grid-cols-3"
      }
    >
      {isMapView && <input type="hidden" name="view" value="map" />}

      {isMapView ? (
        typeSelect
      ) : (
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Tipo</span>
          {typeSelect}
        </label>
      )}

      {!isMapView && (
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium text-zinc-700">Provincia</span>
          <select
            name="province"
            defaultValue={currentProvince ?? ""}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-zinc-900"
          >
            <option value="">Todas las provincias</option>
            {provinces.map((province) => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
        </label>
      )}

      {!isMapView && (
        <div className="flex items-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            Filtrar
          </button>
        </div>
      )}
    </form>
  );
}
