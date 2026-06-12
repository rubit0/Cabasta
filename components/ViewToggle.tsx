import Link from "next/link";

export type ViewMode = "grid" | "map";

interface ViewToggleProps {
  currentView: ViewMode;
  searchParams: Record<string, string | undefined>;
  compact?: boolean;
}

function buildViewUrl(
  view: ViewMode,
  searchParams: Record<string, string | undefined>,
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (!value || key === "view") continue;
    if (view === "map" && key === "province") continue;
    params.set(key, value);
  }

  if (view === "grid") {
    params.set("view", "grid");
  } else {
    params.set("view", "map");
  }

  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export function ViewToggle({
  currentView,
  searchParams,
  compact = false,
}: ViewToggleProps) {
  const views: { id: ViewMode; label: string }[] = [
    { id: "map", label: compact ? "Mapa" : "Mapa + lista" },
    { id: "grid", label: "Lista" },
  ];

  return (
    <div
      className={`inline-flex shrink-0 rounded-lg border border-zinc-200 bg-white p-1 ${
        compact ? "" : "shadow-sm"
      }`}
    >
      {views.map((view) => {
        const active = currentView === view.id;

        return (
          <Link
            key={view.id}
            href={buildViewUrl(view.id, searchParams)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition sm:px-4 sm:py-2 sm:text-sm ${
              active
                ? "bg-emerald-600 text-white shadow-sm"
                : "text-zinc-600 hover:bg-zinc-50"
            }`}
            aria-current={active ? "page" : undefined}
          >
            {view.label}
          </Link>
        );
      })}
    </div>
  );
}
