"use client";

import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface TooltipProps {
  content: string;
  label?: string;
  className?: string;
}

export function Tooltip({ content, label = "More info", className }: TooltipProps) {
  return (
    <span className={cn("group relative inline-flex", className)}>
      <button
        type="button"
        aria-label={label}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/10 bg-white/5 text-secondary transition-colors hover:border-white/20 hover:text-foreground"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      <span className="pointer-events-none absolute left-1/2 top-[calc(100%+0.55rem)] z-40 hidden w-60 -translate-x-1/2 rounded-lg border border-white/10 bg-[#0f1723] px-3 py-2 text-xs leading-5 text-secondary shadow-panel group-hover:block">
        {content}
      </span>
    </span>
  );
}
