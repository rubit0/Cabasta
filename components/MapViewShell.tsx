"use client";

import { useCallback, useEffect, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { PropertyExplorer } from "@/components/PropertyExplorer";
import type { MapProperty } from "@/lib/coordinates";
import type { ExplorerProperty } from "@/lib/explorer-types";
import { PropertyType } from "@prisma/client";

interface MapViewShellProps {
  searchParams: Record<string, string | undefined>;
  totalCount: number;
  properties: ExplorerProperty[];
  mapProperties: MapProperty[];
  currentType?: PropertyType;
}

export function MapViewShell({
  searchParams,
  totalCount,
  properties,
  mapProperties,
  currentType,
}: MapViewShellProps) {
  const [visibleCount, setVisibleCount] = useState(totalCount);

  useEffect(() => {
    setVisibleCount(totalCount);
  }, [totalCount]);

  const handleVisibleCountChange = useCallback((count: number) => {
    setVisibleCount(count);
  }, []);

  const isFilteredByViewport =
    visibleCount !== totalCount;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <AppHeader
        currentView="map"
        searchParams={searchParams}
        totalCount={totalCount}
        visibleCount={isFilteredByViewport ? visibleCount : undefined}
      />

      <PropertyExplorer
        properties={properties}
        mapProperties={mapProperties}
        currentType={currentType}
        onVisibleCountChange={handleVisibleCountChange}
      />
    </div>
  );
}
