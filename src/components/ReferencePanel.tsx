import { ExternalLink } from "lucide-react";
import type { LearnReference } from "@/lib/analysis/types";

export function ReferencePanel({ references }: { references: LearnReference[] }) {
  return (
    <section className="border border-white/8 bg-panel p-5 shadow-panel">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">References</p>
          <h2 className="mt-1 text-lg font-semibold text-foreground">Primary literature</h2>
        </div>
        <p className="max-w-xl text-right text-sm text-secondary">
          These links anchor the learning pages to primary or primary-indexed literature, not a summary blog layer.
        </p>
      </div>

      <div className="mt-5 grid gap-3">
        {references.map((reference) => (
          <a
            key={reference.url}
            href={reference.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-start justify-between gap-4 border border-white/8 bg-white/[0.03] px-4 py-4 transition-colors hover:border-white/14 hover:bg-white/[0.05]"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{reference.title}</p>
              <p className="mt-1 text-sm text-secondary">
                {reference.journal} • {reference.year}
              </p>
            </div>
            <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
          </a>
        ))}
      </div>
    </section>
  );
}
