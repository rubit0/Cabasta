"use client";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";
import { useEffect, useRef, useState } from "react";
import type { MapProperty, MapViewportBounds } from "@/lib/coordinates";
import { formatAuctionDate } from "@/lib/auction";
import { formatPrice, TYPE_LABELS } from "@/lib/property-labels";

interface PropertyMapProps {
  properties: MapProperty[];
  activeId?: string | null;
  focusTarget?: { id: string; scrollList: boolean } | null;
  onFocusComplete?: () => void;
  onSelect?: (id: string) => void;
  onOpenDetail?: (id: string) => void;
  onBoundsChange?: (bounds: MapViewportBounds) => void;
  fullHeight?: boolean;
}

const SPAIN_CENTER: [number, number] = [40.4168, -3.7038];
const DEFAULT_ZOOM = 6;
const PRICE_MARKER_MIN_ZOOM = 8;
const CLUSTER_DISABLE_ZOOM = 15;
const MARKER_PAN_OFFSET_Y = 140;
const PRICE_MARKER_CLASS = "cabasta-map-marker";

function panToMarkerWithPopupRoom(
  map: import("leaflet").Map,
  lat: number,
  lng: number,
  options?: { animate?: boolean; duration?: number },
) {
  const zoom = map.getZoom();
  const pinPoint = map.project([lat, lng], zoom);
  const centerPoint = pinPoint.subtract([0, MARKER_PAN_OFFSET_Y]);
  map.panTo(map.unproject(centerPoint, zoom), {
    animate: options?.animate ?? true,
    duration: options?.duration ?? 0.4,
  });
}

function toViewportBounds(
  bounds: import("leaflet").LatLngBounds,
): MapViewportBounds {
  return {
    north: bounds.getNorth(),
    south: bounds.getSouth(),
    east: bounds.getEast(),
    west: bounds.getWest(),
  };
}

function buildPopupContent(property: MapProperty): string {
  const priceLine =
    property.price !== null
      ? `<p style="margin:4px 0 0;font-weight:700;">${formatPrice(property.price)}</p>`
      : "";

  const approximateLine = property.approximate
    ? `<p style="margin:4px 0 0;font-size:11px;color:#71717a;">${
        property.accuracy === "estimated"
          ? "Ubicación estimada (sin dirección completa)"
          : "Ubicación aproximada (centro de provincia)"
      }</p>`
    : "";

  return `
    <div style="min-width:180px;font-family:system-ui,sans-serif;">
      <p style="margin:0;font-size:11px;font-weight:600;color:#059669;text-transform:uppercase;">${TYPE_LABELS[property.type]}</p>
      <p style="margin:4px 0 0;font-size:14px;font-weight:600;line-height:1.3;">${property.title}</p>
      <p style="margin:4px 0 0;font-size:12px;color:#52525b;">${property.city}, ${property.province}</p>
      ${priceLine}
      <p style="margin:4px 0 0;font-size:12px;color:#52525b;">Finaliza: ${formatAuctionDate(property.endDate)}</p>
      ${approximateLine}
      <button type="button" data-open-detail data-property-id="${property.id}" style="display:block;width:100%;margin-top:12px;padding:10px 14px;border:none;border-radius:8px;background:#059669;color:#fff;font-size:13px;font-weight:600;font-family:system-ui,sans-serif;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,0.12);">Ver detalle</button>
    </div>
  `;
}

function buildMarkerIcon(options: {
  active: boolean;
  price: number | null;
  showPrice: boolean;
}) {
  const { active, price, showPrice } = options;

  if (showPrice && price != null) {
    const label = formatPrice(price);
    const background = active ? "#047857" : "#ffffff";
    const color = active ? "#ffffff" : "#18181b";
    const border = active ? "#047857" : "#d4d4d8";
    const width = Math.min(132, Math.max(68, label.length * 7 + 24));
    const height = 36;

    return {
      html: `
        <div style="width:${width}px;height:${height}px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;">
          <div style="padding:5px 10px;background:${background};color:${color};border:2px solid ${border};border-radius:9999px;font-size:12px;font-weight:700;line-height:1;font-family:system-ui,-apple-system,sans-serif;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,${active ? "0.28" : "0.14"});">${label}</div>
          <div style="width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-top:7px solid ${background};margin-top:-1px;"></div>
        </div>
      `,
      iconSize: [width, height] as [number, number],
      iconAnchor: [width / 2, height] as [number, number],
      popupAnchor: [0, -(height + 3)] as [number, number],
    };
  }

  const dotColor = active ? "#047857" : "#059669";
  const size = active ? 18 : 14;
  const anchor = size / 2;

  return {
    html: `<div style="width:${size}px;height:${size}px;background:${dotColor};border:2px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.${active ? "45" : "35"});"></div>`,
    iconSize: [size, size] as [number, number],
    iconAnchor: [anchor, anchor] as [number, number],
    popupAnchor: [0, -(anchor + 3)] as [number, number],
  };
}

function buildMarkerDivIcon(
  L: typeof import("leaflet"),
  options: {
    active: boolean;
    price: number | null;
    showPrice: boolean;
  },
) {
  return L.divIcon({
    className:
      options.showPrice && options.price != null ? PRICE_MARKER_CLASS : "",
    ...buildMarkerIcon(options),
  });
}

function createClusterGroup(L: typeof import("leaflet")) {
  return L.markerClusterGroup({
    chunkedLoading: true,
    chunkInterval: 150,
    chunkDelay: 50,
    showCoverageOnHover: false,
    spiderfyOnMaxZoom: true,
    zoomToBoundsOnClick: true,
    disableClusteringAtZoom: CLUSTER_DISABLE_ZOOM,
    maxClusterRadius: (zoom) => (zoom >= PRICE_MARKER_MIN_ZOOM ? 50 : 80),
    iconCreateFunction: (cluster) => {
      const count = cluster.getChildCount();
      const sizeClass =
        count >= 100 ? " cabasta-marker-cluster--lg" : count >= 20 ? " cabasta-marker-cluster--md" : "";

      return L.divIcon({
        html: `<div><span>${count}</span></div>`,
        className: `cabasta-marker-cluster${sizeClass}`,
        iconSize: L.point(44, 44),
      });
    },
  });
}

export function PropertyMap({
  properties,
  activeId = null,
  focusTarget = null,
  onFocusComplete,
  onSelect,
  onOpenDetail,
  onBoundsChange,
  fullHeight = false,
}: PropertyMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<import("leaflet").Map | null>(null);
  const clusterGroupRef = useRef<import("leaflet").MarkerClusterGroup | null>(
    null,
  );
  const markersRef = useRef<Map<string, import("leaflet").Marker>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const onOpenDetailRef = useRef(onOpenDetail);
  onOpenDetailRef.current = onOpenDetail;
  const onBoundsChangeRef = useRef(onBoundsChange);
  onBoundsChangeRef.current = onBoundsChange;
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const propertiesRef = useRef(properties);
  propertiesRef.current = properties;
  const [mapReady, setMapReady] = useState(false);
  const [mapZoom, setMapZoom] = useState<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || mapRef.current) return;

    let map: import("leaflet").Map | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let popupClickHandler: ((event: MouseEvent) => void) | null = null;
    let cancelled = false;

    void import("leaflet").then((leafletModule) => {
      void import("leaflet.markercluster").then(() => {
        if (cancelled || !containerRef.current || mapRef.current) return;

        const L = leafletModule.default;
        map = L.map(container, {
          scrollWheelZoom: true,
          zoomControl: true,
        });
        mapRef.current = map;

        L.tileLayer(
          "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
          {
            attribution:
              '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: "abcd",
            maxZoom: 20,
          },
        ).addTo(map);

        const clusterGroup = createClusterGroup(L);
        clusterGroup.addTo(map);
        clusterGroupRef.current = clusterGroup;

        map.setView(SPAIN_CENTER, DEFAULT_ZOOM);
        setMapReady(true);

        const emitBounds = () => {
          if (!map) return;
          onBoundsChangeRef.current?.(toViewportBounds(map.getBounds()));
        };

        map.on("moveend", emitBounds);
        map.on("zoom", () => {
          if (!map) return;
          setMapZoom(map.getZoom());
        });
        map.on("zoomend", () => {
          emitBounds();
          if (!map) return;
          setMapZoom(map.getZoom());
        });

        resizeObserver = new ResizeObserver(() => {
          map?.invalidateSize();
        });
        resizeObserver.observe(container);

        requestAnimationFrame(() => {
          map?.invalidateSize();
        });

        const handlePopupAction = (event: MouseEvent) => {
          const target = (event.target as HTMLElement).closest(
            "[data-open-detail]",
          );
          if (!target) return;

          event.preventDefault();
          const id = target.getAttribute("data-property-id");
          if (!id) return;

          onOpenDetailRef.current?.(id);
          markersRef.current.get(id)?.closePopup();
        };

        popupClickHandler = handlePopupAction;
        map.getContainer().addEventListener("click", handlePopupAction);
        setMapZoom(map.getZoom());
        emitBounds();
      });
    });

    return () => {
      cancelled = true;
      setMapReady(false);
      resizeObserver?.disconnect();
      const currentMap = mapRef.current;
      if (currentMap && popupClickHandler) {
        currentMap
          .getContainer()
          .removeEventListener("click", popupClickHandler);
      }
      clusterGroupRef.current?.clearLayers();
      clusterGroupRef.current = null;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
      markersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const clusterGroup = clusterGroupRef.current;
    if (!mapReady || !map || !clusterGroup) return;

    void import("leaflet").then((leafletModule) => {
      const L = leafletModule.default;
      if (!mapRef.current || !clusterGroupRef.current) return;

      clusterGroup.clearLayers();
      markersRef.current.clear();

      const bounds = L.latLngBounds([]);
      const showPrice = map.getZoom() >= PRICE_MARKER_MIN_ZOOM;

      for (const property of properties) {
        const marker = L.marker([property.lat, property.lng], {
          icon: buildMarkerDivIcon(L, {
            active: false,
            price: property.price,
            showPrice,
          }),
        });

        marker.bindPopup(buildPopupContent(property), {
          autoPan: false,
          className: "cabasta-map-popup",
        });

        marker.on("click", () => {
          onSelectRef.current?.(property.id);
          panToMarkerWithPopupRoom(map, property.lat, property.lng);
        });

        clusterGroup.addLayer(marker);
        markersRef.current.set(property.id, marker);
        bounds.extend([property.lat, property.lng]);
      }

      if (properties.length === 1) {
        map.setView([properties[0].lat, properties[0].lng], 13);
      } else if (properties.length > 1) {
        map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
      } else {
        map.setView(SPAIN_CENTER, DEFAULT_ZOOM);
      }

      setMapZoom(map.getZoom());

      requestAnimationFrame(() => {
        map.invalidateSize();
        onBoundsChangeRef.current?.(toViewportBounds(map.getBounds()));
        setMapZoom(map.getZoom());
      });
    });
  }, [properties, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!mapReady || !map || mapZoom === null || markersRef.current.size === 0) {
      return;
    }

    void import("leaflet").then((leafletModule) => {
      const L = leafletModule.default;
      if (!mapRef.current) return;

      const showPrice = mapZoom >= PRICE_MARKER_MIN_ZOOM;

      for (const [id, marker] of markersRef.current) {
        const property = propertiesRef.current.find((item) => item.id === id);
        if (!property) continue;

        marker.setIcon(
          buildMarkerDivIcon(L, {
            active: id === activeIdRef.current,
            price: property.price,
            showPrice,
          }),
        );
        marker.setZIndexOffset(id === activeIdRef.current ? 1000 : 0);
      }
    });
  }, [mapZoom, activeId, mapReady]);

  useEffect(() => {
    if (!focusTarget || !mapRef.current) return;

    const property = properties.find((item) => item.id === focusTarget.id);
    if (!property) {
      onFocusComplete?.();
      return;
    }

    if (focusTarget.scrollList) {
      document
        .getElementById(`property-${focusTarget.id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      panToMarkerWithPopupRoom(mapRef.current, property.lat, property.lng);
    }

    onFocusComplete?.();
  }, [focusTarget, properties, onFocusComplete]);

  if (properties.length === 0) {
    return (
      <div
        className={`flex items-center justify-center bg-zinc-100 p-8 text-center ${
          fullHeight
            ? "absolute inset-0"
            : "h-[420px] rounded-xl border border-dashed border-zinc-300 sm:h-[560px]"
        }`}
      >
        <p className="max-w-sm text-zinc-600">
          No hay propiedades para mostrar en el mapa con los filtros actuales.
        </p>
      </div>
    );
  }

  return (
    <div
      className={
        fullHeight
          ? "absolute inset-0 z-0 bg-[#f2f2f2]"
          : "overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
      }
    >
      <div
        ref={containerRef}
        className={
          fullHeight ? "absolute inset-0" : "h-[420px] w-full sm:h-[560px]"
        }
        aria-label="Mapa de propiedades en subasta"
      />
    </div>
  );
}
