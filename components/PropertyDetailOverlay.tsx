"use client";

import { useEffect } from "react";
import { PropertyDetailContent } from "@/components/PropertyDetailContent";
import type { ExplorerProperty } from "@/lib/explorer-types";

interface PropertyDetailOverlayProps {
  property: ExplorerProperty;
  onClose: () => void;
}

export function PropertyDetailOverlay({
  property,
  onClose,
}: PropertyDetailOverlayProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-20 flex flex-col overflow-hidden bg-white">
      <div className="flex shrink-0 items-center justify-between border-b border-zinc-100 px-4 py-3">
        <p className="text-sm font-medium text-zinc-900">Detalle de la subasta</p>
        <button
          type="button"
          onClick={onClose}
          className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
          aria-label="Cerrar detalle"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        <PropertyDetailContent property={property} />
      </div>
    </div>
  );
}
