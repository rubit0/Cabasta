import type { PropertyType } from "@prisma/client";
import { Building2, Home, Landmark, Map, type LucideIcon } from "lucide-react";
import { TYPE_LABELS } from "@/lib/property-labels";

const TYPE_ICONS: Record<PropertyType, LucideIcon> = {
  APARTMENT: Building2,
  HOUSE: Home,
  LAND: Map,
  OTHER: Landmark,
};

const SIZE_STYLES = {
  xs: {
    container: "h-11 w-11 rounded-md",
    icon: "h-5 w-5",
    label: "sr-only",
  },
  sm: {
    container: "h-20 w-24 rounded-md",
    icon: "h-7 w-7",
    label: "text-[10px] font-semibold uppercase tracking-wide",
  },
  md: {
    container: "h-40 w-full rounded-none",
    icon: "h-10 w-10",
    label: "text-sm font-medium uppercase tracking-wide",
  },
} as const;

interface PropertyTypeVisualProps {
  type: PropertyType;
  size?: keyof typeof SIZE_STYLES;
  showLabel?: boolean;
  className?: string;
}

export function PropertyTypeVisual({
  type,
  size = "sm",
  showLabel = true,
  className = "",
}: PropertyTypeVisualProps) {
  const Icon = TYPE_ICONS[type];
  const styles = SIZE_STYLES[size];
  const label = TYPE_LABELS[type];

  return (
    <div
      className={`flex shrink-0 flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-emerald-50 to-zinc-100 text-emerald-700 ${styles.container} ${className}`}
      aria-hidden={!showLabel}
    >
      <Icon className={styles.icon} strokeWidth={1.75} aria-hidden />
      {showLabel && <span className={styles.label}>{label}</span>}
    </div>
  );
}

export function PropertyTypeBadge({ type }: { type: PropertyType }) {
  const Icon = TYPE_ICONS[type];

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-medium text-emerald-700 shadow-sm">
      <Icon className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
      {TYPE_LABELS[type]}
    </span>
  );
}

export { TYPE_ICONS };
