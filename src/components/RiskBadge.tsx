import type { RiskLevel } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

const toneClasses: Record<RiskLevel, string> = {
  low: "border-emerald-400/30 bg-emerald-400/12 text-emerald-200",
  medium: "border-amber-400/30 bg-amber-400/12 text-amber-200",
  high: "border-rose-400/30 bg-rose-400/12 text-rose-200",
};

export function RiskBadge({ level }: { level: RiskLevel }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.24em]",
        toneClasses[level],
      )}
    >
      {level}
    </span>
  );
}
