import Link from "next/link";
import { ViewToggle, type ViewMode } from "@/components/ViewToggle";

interface AppHeaderProps {
  currentView: ViewMode;
  searchParams: Record<string, string | undefined>;
  totalCount?: number;
  visibleCount?: number;
}

function formatPropertyCount(totalCount: number, visibleCount?: number) {
  if (visibleCount !== undefined && visibleCount !== totalCount) {
    return `${visibleCount} de ${totalCount} propiedades`;
  }

  return `${totalCount} propiedades`;
}

export function AppHeader({
  currentView,
  searchParams,
  totalCount,
  visibleCount,
}: AppHeaderProps) {
  return (
    <header className="shrink-0 border-b border-zinc-200 bg-white">
      <div className="flex items-center justify-between px-4 py-3 lg:px-6">
        <Link href="/" className="flex items-baseline gap-2">
          <span className="text-xl font-bold text-emerald-700">Cabasta</span>
          <span className="hidden text-sm text-zinc-500 sm:inline">
            Subastas públicas de inmuebles
          </span>
        </Link>
        <div className="flex items-center gap-3">
          {totalCount !== undefined && (
            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              {formatPropertyCount(totalCount, visibleCount)}
            </span>
          )}
          <ViewToggle
            currentView={currentView}
            searchParams={searchParams}
            compact
          />
        </div>
      </div>
    </header>
  );
}
