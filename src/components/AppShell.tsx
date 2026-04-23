"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, GitCompareArrows, GraduationCap, Settings2, Sparkles, Stars, Archive } from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  {
    label: "Analyze",
    href: "/",
    icon: FlaskConical,
  },
  {
    label: "Learn",
    href: "/learn",
    icon: GraduationCap,
  },
  {
    label: "Saved",
    href: "/saved",
    icon: Archive,
  },
  {
    label: "Compare",
    href: "/compare",
    icon: GitCompareArrows,
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings2,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.08),_transparent_28%),linear-gradient(180deg,rgba(17,24,39,0.92),rgba(11,15,20,1))]" />
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1680px] flex-col px-4 pb-6 pt-4 sm:px-6 lg:px-8">
        <header className="sticky top-3 z-30 border border-white/8 bg-panel/90 shadow-panel backdrop-blur-sm">
          <div className="flex flex-col gap-4 px-4 py-4 lg:px-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-emerald-400/20 bg-emerald-400/10 text-emerald-300">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] uppercase tracking-[0.32em] text-muted">
                    Genome Engineering Platform
                  </p>
                  <h1 className="text-xl font-semibold text-foreground">
                    CRISPR Design Studio
                  </h1>
                  <p className="mt-1 max-w-2xl text-sm text-secondary">
                    Scientific design, local specificity triage, and explorable learning content in one dark-mode workspace.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-secondary">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  Heuristic scoring enabled
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  <Stars className="h-3.5 w-3.5 text-sky-300" />
                  NGG / SpCas9 workflow
                </div>
              </div>
            </div>

            <nav className="grid grid-cols-2 gap-2 md:grid-cols-5">
              {navigation.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === item.href
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);

                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-all",
                      active
                        ? "border-emerald-400/30 bg-emerald-400/12 text-foreground shadow-[0_0_0_1px_rgba(52,211,153,0.15)]"
                        : "border-white/8 bg-white/[0.03] text-secondary hover:border-white/15 hover:bg-white/[0.06] hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </header>

        <main className="flex-1 py-6">{children}</main>
      </div>
    </div>
  );
}
