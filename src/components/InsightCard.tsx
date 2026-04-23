import { AlertTriangle, Lightbulb, Sparkles } from "lucide-react";
import type { InsightTone } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";

interface InsightCardProps {
  tone: InsightTone;
  title: string;
  description: string;
}

const iconMap = {
  important: Sparkles,
  insight: Lightbulb,
  warning: AlertTriangle,
} satisfies Record<InsightTone, typeof Sparkles>;

const toneMap = {
  important: "border-sky-400/20 bg-sky-400/8 text-sky-100",
  insight: "border-emerald-400/20 bg-emerald-400/8 text-emerald-100",
  warning: "border-amber-400/20 bg-amber-400/8 text-amber-100",
} satisfies Record<InsightTone, string>;

export function InsightCard({ tone, title, description }: InsightCardProps) {
  const Icon = iconMap[tone];

  return (
    <div className={cn("border p-4 shadow-panel", toneMap[tone])}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black/15">
          <Icon className="h-4 w-4" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{title}</p>
          <p className="mt-1 text-sm leading-6 text-secondary">{description}</p>
        </div>
      </div>
    </div>
  );
}
