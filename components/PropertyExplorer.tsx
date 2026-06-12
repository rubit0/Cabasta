"use client";

import { useCallback, useMemo, useState } from "react";
import { PropertyDetailOverlay } from "@/components/PropertyDetailOverlay";
import { PropertyFilters } from "@/components/PropertyFilters";
import { PropertyListItem } from "@/components/PropertyListItem";
import { PropertyMap } from "@/components/PropertyMap";
import type { MapProperty, MapViewportBounds } from "@/lib/coordinates";
import { isWithinBounds } from "@/lib/coordinates";
import type { ExplorerProperty } from "@/lib/explorer-types";
import { PropertyType } from "@prisma/client";

interface PropertyExplorerProps {
  properties: ExplorerProperty[];
  mapProperties: MapProperty[];
  currentType?: PropertyType;
}

export function PropertyExplorer({
  properties,
  mapProperties,
  currentType,
}: PropertyExplorerProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [focusTarget, setFocusTarget] = useState<{
    id: string;
    scrollList: boolean;
  } | null>(null);
  const [viewportBounds, setViewportBounds] =
    useState<MapViewportBounds | null>(null);

  const coordinatesById = useMemo(() => {
    const lookup = new Map<string, { lat: number; lng: number }>();
    for (const property of mapProperties) {
      lookup.set(property.id, { lat: property.lat, lng: property.lng });
    }
    return lookup;
  }, [mapProperties]);

  const visibleProperties = useMemo(() => {
    if (!viewportBounds) return properties;

    return properties.filter((property) => {
      const coordinates = coordinatesById.get(property.id);
      if (!coordinates) return false;
      return isWithinBounds(
        coordinates.lat,
        coordinates.lng,
        viewportBounds,
      );
    });
  }, [properties, viewportBounds, coordinatesById]);

  const detailProperty = useMemo(
    () => properties.find((property) => property.id === detailId) ?? null,
    [properties, detailId],
  );

  const selectFromSidebar = useCallback((id: string) => {
    setActiveId(id);
    setDetailId(id);
    setFocusTarget({ id, scrollList: false });
  }, []);

  const selectFromMap = useCallback((id: string) => {
    setActiveId(id);
    setFocusTarget({ id, scrollList: true });
  }, []);

  const openDetail = useCallback((id: string) => {
    setActiveId(id);
    setDetailId(id);
  }, []);

  const closeDetail = useCallback(() => {
    setDetailId(null);
  }, []);

  const clearFocusTarget = useCallback(() => {
    setFocusTarget(null);
  }, []);

  const handleBoundsChange = useCallback((bounds: MapViewportBounds) => {
    setViewportBounds(bounds);
  }, []);

  const isFilteredByViewport =
    viewportBounds !== null && visibleProperties.length !== properties.length;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      <aside className="flex min-h-0 w-full shrink-0 flex-col overflow-hidden border-b border-zinc-200 bg-white lg:h-full lg:max-w-[420px] lg:min-h-0 lg:w-[380px] lg:border-r lg:border-b-0 xl:w-[420px]">
        <div className="shrink-0 border-b border-zinc-100 p-4">
          <div className="mb-4">
            <p className="text-sm font-semibold text-zinc-900">
              {isFilteredByViewport
                ? `${visibleProperties.length} de ${properties.length} resultados`
                : `${properties.length} resultados`}
            </p>
          </div>

          <PropertyFilters
            currentType={currentType}
            currentView="map"
            variant="sidebar"
          />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">
          {properties.length === 0 ? (
            <p className="p-4 text-center text-sm text-zinc-600">
              No hay propiedades con estos filtros.
            </p>
          ) : visibleProperties.length === 0 ? (
            <p className="p-4 text-center text-sm text-zinc-600">
              No hay propiedades en el área visible del mapa. Amplía la vista o
              desplázate.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {visibleProperties.map((property) => (
                <PropertyListItem
                  key={property.id}
                  property={property}
                  isActive={activeId === property.id}
                  isDetailOpen={detailId === property.id}
                  onSelect={() => selectFromSidebar(property.id)}
                />
              ))}
            </div>
          )}
        </div>
      </aside>

      <div className="relative min-h-0 flex-1 lg:min-h-0">
        <PropertyMap
          properties={mapProperties}
          activeId={activeId}
          focusTarget={focusTarget}
          onFocusComplete={clearFocusTarget}
          onSelect={selectFromMap}
          onOpenDetail={openDetail}
          onBoundsChange={handleBoundsChange}
          fullHeight
        />

        {detailProperty && (
          <PropertyDetailOverlay
            property={detailProperty}
            onClose={closeDetail}
          />
        )}
      </div>
    </div>
  );
}
