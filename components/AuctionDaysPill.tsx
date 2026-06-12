import { Timer } from "lucide-react";
import { getAuctionDaysRemaining } from "@/lib/auction";

export function AuctionDaysPill({ endDate }: { endDate: Date | string }) {
  const daysRemaining = getAuctionDaysRemaining(endDate);
  if (daysRemaining === null) return null;

  return (
    <span
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zinc-600"
      title={
        daysRemaining === 0
          ? "Finaliza hoy"
          : daysRemaining === 1
            ? "1 día restante"
            : `${daysRemaining} días restantes`
      }
    >
      <Timer className="size-[1em] shrink-0" strokeWidth={2} aria-hidden />
      {daysRemaining}
    </span>
  );
}
