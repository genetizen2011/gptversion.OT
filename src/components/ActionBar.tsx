"use client";

import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ActionBarItem {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  shortcut?: string;
  disabled?: boolean;
  tone?: "primary" | "secondary";
}

interface ActionBarProps {
  eyebrow: string;
  title: string;
  description: string;
  actions: ActionBarItem[];
  meta?: React.ReactNode;
}

export function ActionBar({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: ActionBarProps) {
  return (
    <section className="border border-white/8 bg-panel p-4 shadow-panel lg:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">{eyebrow}</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-secondary">{description}</p>
        </div>

        <div className="flex flex-col items-stretch gap-3 xl:items-end">{meta}</div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-6">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={`${action.label}-${action.shortcut ?? "none"}`}
              type="button"
              disabled={action.disabled}
              onClick={action.onClick}
              className={cn(
                "inline-flex min-h-12 items-center justify-between gap-3 border px-3 py-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45",
                action.tone === "primary"
                  ? "border-emerald-400/25 bg-emerald-400/10 text-foreground hover:border-emerald-300/35 hover:bg-emerald-400/14"
                  : "border-white/8 bg-white/[0.03] text-foreground hover:border-white/15 hover:bg-white/[0.06]",
              )}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-black/15 text-secondary">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm font-medium">{action.label}</span>
              </span>
              {action.shortcut ? (
                <span className="rounded-md border border-white/8 bg-black/20 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-muted">
                  {action.shortcut}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
