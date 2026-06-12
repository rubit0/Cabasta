import type { Property } from "@prisma/client";

export const TYPE_LABELS: Record<Property["type"], string> = {
  HOUSE: "Casa",
  APARTMENT: "Piso",
  LAND: "Terreno",
  OTHER: "Otro",
};

export function formatPrice(value: number) {
  return new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}
