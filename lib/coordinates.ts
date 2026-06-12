import type { Property } from "@prisma/client";

const SPAIN_CENTER = { lat: 40.4168, lng: -3.7038 };

/** Approximate center of each Spanish province (capital or geographic center). */
const PROVINCE_COORDINATES: Record<string, { lat: number; lng: number }> = {
  "a coruna": { lat: 43.3623, lng: -8.4115 },
  coruna: { lat: 43.3623, lng: -8.4115 },
  alava: { lat: 42.8467, lng: -2.6716 },
  araba: { lat: 42.8467, lng: -2.6716 },
  albacete: { lat: 38.9942, lng: -1.8584 },
  alicante: { lat: 38.3452, lng: -0.481 },
  almeria: { lat: 36.834, lng: -2.4637 },
  asturias: { lat: 43.3614, lng: -5.8593 },
  avila: { lat: 40.6566, lng: -4.6812 },
  badajoz: { lat: 38.8794, lng: -6.9706 },
  "baleares": { lat: 39.5696, lng: 2.6502 },
  "illes balears": { lat: 39.5696, lng: 2.6502 },
  barcelona: { lat: 41.3851, lng: 2.1734 },
  bizkaia: { lat: 43.263, lng: -2.935 },
  vizcaya: { lat: 43.263, lng: -2.935 },
  burgos: { lat: 42.3439, lng: -3.6969 },
  caceres: { lat: 39.4753, lng: -6.3724 },
  cadiz: { lat: 36.5271, lng: -6.2886 },
  cantabria: { lat: 43.1828, lng: -3.9878 },
  castellon: { lat: 39.9864, lng: -0.0513 },
  "ciudad real": { lat: 38.9848, lng: -3.9274 },
  cordoba: { lat: 37.8882, lng: -4.7794 },
  cuenca: { lat: 40.0704, lng: -2.1374 },
  guipuzcoa: { lat: 43.3124, lng: -1.9812 },
  gipuzkoa: { lat: 43.3124, lng: -1.9812 },
  girona: { lat: 41.9794, lng: 2.8214 },
  gerona: { lat: 41.9794, lng: 2.8214 },
  granada: { lat: 37.1773, lng: -3.5986 },
  guadalajara: { lat: 40.6328, lng: -3.1669 },
  huelva: { lat: 37.2614, lng: -6.9447 },
  huesca: { lat: 42.1401, lng: -0.4087 },
  jaen: { lat: 37.7796, lng: -3.7849 },
  "la rioja": { lat: 42.4627, lng: -2.4449 },
  rioja: { lat: 42.4627, lng: -2.4449 },
  "las palmas": { lat: 28.1235, lng: -15.4363 },
  leon: { lat: 42.5987, lng: -5.5671 },
  lleida: { lat: 41.6176, lng: 0.62 },
  lerida: { lat: 41.6176, lng: 0.62 },
  lugo: { lat: 43.012, lng: -7.5558 },
  madrid: { lat: 40.4168, lng: -3.7038 },
  malaga: { lat: 36.7213, lng: -4.4214 },
  murcia: { lat: 37.9922, lng: -1.1307 },
  navarra: { lat: 42.8125, lng: -1.6458 },
  ourense: { lat: 42.34, lng: -7.8645 },
  orense: { lat: 42.34, lng: -7.8645 },
  palencia: { lat: 42.0096, lng: -4.5288 },
  pontevedra: { lat: 42.4336, lng: -8.6486 },
  salamanca: { lat: 40.9701, lng: -5.6635 },
  "santa cruz de tenerife": { lat: 28.4636, lng: -16.2518 },
  tenerife: { lat: 28.4636, lng: -16.2518 },
  segovia: { lat: 40.9429, lng: -4.1088 },
  sevilla: { lat: 37.3891, lng: -5.9845 },
  soria: { lat: 41.764, lng: -2.4688 },
  tarragona: { lat: 41.1189, lng: 1.2445 },
  teruel: { lat: 40.3456, lng: -1.1065 },
  toledo: { lat: 39.8628, lng: -4.0273 },
  valencia: { lat: 39.4699, lng: -0.3763 },
  valladolid: { lat: 41.6523, lng: -4.7245 },
  zamora: { lat: 41.5033, lng: -5.7438 },
  zaragoza: { lat: 41.6488, lng: -0.8891 },
  ceuta: { lat: 35.8883, lng: -5.3162 },
  melilla: { lat: 35.2923, lng: -2.9381 },
};

const UNKNOWN_LOCATION_VALUES = new Set([
  "",
  "desconocido",
  "unknown",
  "ubicacion no disponible",
  "n/a",
]);

export type MapAccuracy = "exact" | "province" | "estimated";

export interface MapCoordinates {
  lat: number;
  lng: number;
  approximate: boolean;
  accuracy: MapAccuracy;
}

export interface MapProperty {
  id: string;
  title: string;
  city: string;
  province: string;
  type: Property["type"];
  price: number | null;
  endDate: Date;
  lat: number;
  lng: number;
  approximate: boolean;
  accuracy: MapAccuracy;
}

export interface MapViewportBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

export function isWithinBounds(
  lat: number,
  lng: number,
  bounds: MapViewportBounds,
): boolean {
  return (
    lat >= bounds.south &&
    lat <= bounds.north &&
    lng >= bounds.west &&
    lng <= bounds.east
  );
}

function normalizeKey(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function isUnknownLocation(value: string): boolean {
  return UNKNOWN_LOCATION_VALUES.has(normalizeKey(value));
}

function lookupProvinceCoordinates(
  ...candidates: string[]
): { lat: number; lng: number } | null {
  for (const candidate of candidates) {
    if (!candidate || isUnknownLocation(candidate)) continue;

    const key = normalizeKey(candidate);
    if (PROVINCE_COORDINATES[key]) {
      return PROVINCE_COORDINATES[key];
    }

    for (const [provinceKey, coords] of Object.entries(PROVINCE_COORDINATES)) {
      if (key.includes(provinceKey) || provinceKey.includes(key)) {
        return coords;
      }
    }
  }

  return null;
}

/** Spread markers that share the same base coordinates so they remain clickable. */
export function spreadMarkerCoordinates(
  id: string,
  lat: number,
  lng: number,
  spread = 0.035,
): { lat: number; lng: number } {
  let hash = 0;
  for (let index = 0; index < id.length; index += 1) {
    hash = (hash * 31 + id.charCodeAt(index)) >>> 0;
  }

  const angle = ((hash % 360) * Math.PI) / 180;
  const radius = spread * (0.35 + (hash % 100) / 100);

  return {
    lat: lat + radius * Math.cos(angle),
    lng: lng + radius * Math.sin(angle),
  };
}

export function getPropertyCoordinates(
  property: Pick<
    Property,
    "id" | "latitude" | "longitude" | "city" | "province" | "address"
  >,
): MapCoordinates {
  if (property.latitude != null && property.longitude != null) {
    return {
      lat: property.latitude,
      lng: property.longitude,
      approximate: false,
      accuracy: "exact",
    };
  }

  const provinceMatch = lookupProvinceCoordinates(
    property.province,
    property.city,
    property.address,
  );

  if (provinceMatch) {
    const spread = spreadMarkerCoordinates(
      property.id,
      provinceMatch.lat,
      provinceMatch.lng,
    );

    return {
      ...spread,
      approximate: true,
      accuracy: "province",
    };
  }

  const spread = spreadMarkerCoordinates(
    property.id,
    SPAIN_CENTER.lat,
    SPAIN_CENTER.lng,
    0.8,
  );

  return {
    ...spread,
    approximate: true,
    accuracy: "estimated",
  };
}

export function toMapProperty(
  property: Property & {
    auction: {
      startingPrice: { toNumber(): number };
      endDate: Date;
    } | null;
  },
): MapProperty {
  const coordinates = getPropertyCoordinates(property);

  return {
    id: property.id,
    title: property.title,
    city: property.city,
    province: property.province,
    type: property.type,
    price: property.auction
      ? property.auction.startingPrice.toNumber()
      : null,
    endDate: property.auction?.endDate ?? new Date(),
    lat: coordinates.lat,
    lng: coordinates.lng,
    approximate: coordinates.approximate,
    accuracy: coordinates.accuracy,
  };
}
