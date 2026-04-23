"use client";

import Link from "next/link";
import { ArchiveRestore, GitCompareArrows, LoaderCircle, Trash2 } from "lucide-react";
import { useGenomeStorage } from "@/hooks/useGenomeStorage";
import { formatDate } from "@/lib/utils";
import { RiskBadge } from "./RiskBadge";

export function SavedWorkspace() {
  const { hydrated, savedRecords, removeRecord, toggleCompare, compareIds, toggleSaved } =
    useGenomeStorage();

  if (!hydrated) {
    return (
      <div className="flex min-h-[320px] items-center justify-center border border-white/8 bg-panel shadow-panel">
        <div className="inline-flex items-center gap-3 text-sm text-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Hydrating saved runs...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
        <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Saved</p>
        <h1 className="mt-1 text-3xl font-semibold text-foreground">Curated analyses</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-secondary">
          Saved runs persist locally in the browser for zero-config deployment compatibility. Queue any of them for side-by-side compare mode.
        </p>
      </section>

      {savedRecords.length === 0 ? (
        <section className="border border-dashed border-white/12 bg-panel p-8 text-center shadow-panel">
          <p className="text-lg font-semibold text-foreground">No saved analyses yet</p>
          <p className="mt-3 text-sm leading-6 text-secondary">
            Save a run from the Analyze workspace and it will appear here with its top guide, risk band, and compare controls.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
          >
            <ArchiveRestore className="h-4 w-4" />
            Return to analyze
          </Link>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {savedRecords.map((record) => {
            const bestGuide = record.result.guides[0];

            return (
              <article key={record.id} className="border border-white/8 bg-panel p-5 shadow-panel">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-foreground">{record.name}</p>
                    <p className="mt-1 text-sm text-secondary">{formatDate(record.createdAt)}</p>
                  </div>
                  {bestGuide ? <RiskBadge level={bestGuide.riskLevel} /> : null}
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      label: "Top score",
                      value: record.result.summary.overallScore.toFixed(1),
                    },
                    {
                      label: "Guides",
                      value: `${record.result.summary.totalGuides}`,
                    },
                    {
                      label: "Sequence",
                      value: `${record.result.cleanedSequence.length} bp`,
                    },
                  ].map((item) => (
                    <div key={item.label} className="border border-white/8 bg-white/[0.03] p-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{item.label}</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>

                {bestGuide ? (
                  <div className="mt-4 border border-white/8 bg-white/[0.03] p-4">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Lead guide</p>
                    <p className="sequence-font mt-2 text-sm tracking-[0.14em] text-foreground">
                      {bestGuide.guide}
                    </p>
                  </div>
                ) : null}

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href={`/?record=${record.id}`}
                    className="border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    Open in Analyze
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleCompare(record.id)}
                    className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    <GitCompareArrows className="h-4 w-4" />
                    {compareIds.includes(record.id) ? "Remove from compare" : "Queue compare"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaved(record.id)}
                    className="border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    Unsave
                  </button>
                  <button
                    type="button"
                    onClick={() => removeRecord(record.id)}
                    className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
