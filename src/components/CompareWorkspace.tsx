"use client";

import Link from "next/link";
import { GitCompareArrows, LoaderCircle } from "lucide-react";
import { useGenomeStorage } from "@/hooks/useGenomeStorage";
import { formatDate } from "@/lib/utils";
import { RiskBadge } from "./RiskBadge";

const compareMetrics = [
  {
    label: "Top overall score",
    select: (recordId: string, compareRecords: ReturnType<typeof useGenomeStorage>["compareRecords"]) =>
      compareRecords.find((record) => record.id === recordId)?.result.summary.overallScore.toFixed(1) ?? "-",
  },
  {
    label: "Low-risk guides",
    select: (recordId: string, compareRecords: ReturnType<typeof useGenomeStorage>["compareRecords"]) =>
      `${compareRecords.find((record) => record.id === recordId)?.result.summary.lowRiskGuides ?? 0}`,
  },
  {
    label: "Total candidates",
    select: (recordId: string, compareRecords: ReturnType<typeof useGenomeStorage>["compareRecords"]) =>
      `${compareRecords.find((record) => record.id === recordId)?.result.summary.totalGuides ?? 0}`,
  },
  {
    label: "Fragment length",
    select: (recordId: string, compareRecords: ReturnType<typeof useGenomeStorage>["compareRecords"]) =>
      `${compareRecords.find((record) => record.id === recordId)?.result.cleanedSequence.length ?? 0} bp`,
  },
];

export function CompareWorkspace() {
  const { hydrated, compareRecords, records, toggleCompare, compareIds } = useGenomeStorage();

  if (!hydrated) {
    return (
      <div className="flex min-h-[320px] items-center justify-center border border-white/8 bg-panel shadow-panel">
        <div className="inline-flex items-center gap-3 text-sm text-secondary">
          <LoaderCircle className="h-4 w-4 animate-spin" />
          Building compare view...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
        <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Compare</p>
        <h1 className="mt-1 text-3xl font-semibold text-foreground">Run-to-run comparison</h1>
        <p className="mt-4 max-w-3xl text-sm leading-7 text-secondary">
          Compare up to three saved analyses to see how guide density, top score, and risk posture shift between sequence contexts.
        </p>
      </section>

      {compareRecords.length < 2 ? (
        <section className="border border-dashed border-white/12 bg-panel p-8 shadow-panel">
          <div className="flex flex-col items-start gap-3">
            <p className="text-lg font-semibold text-foreground">Queue at least two runs</p>
            <p className="max-w-2xl text-sm leading-6 text-secondary">
              Use the Saved page or the Analyze workspace to queue records for compare mode. The comparison grid activates automatically once two or more runs are selected.
            </p>
            <Link
              href="/saved"
              className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
            >
              <GitCompareArrows className="h-4 w-4" />
              Manage saved runs
            </Link>
          </div>
        </section>
      ) : (
        <>
          <section className="grid gap-4 xl:grid-cols-3">
            {compareRecords.map((record) => {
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
                  {bestGuide ? (
                    <div className="mt-4 border border-white/8 bg-white/[0.03] p-4">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Lead guide</p>
                      <p className="sequence-font mt-2 text-sm tracking-[0.14em] text-foreground">
                        {bestGuide.guide}
                      </p>
                    </div>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => toggleCompare(record.id)}
                    className="mt-4 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    Remove from compare
                  </button>
                </article>
              );
            })}
          </section>

          <section className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Comparison grid</p>
            <div className="mt-5 overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="text-xs uppercase tracking-[0.2em] text-muted">
                    <th className="border-b border-white/8 px-3 py-3">Metric</th>
                    {compareRecords.map((record) => (
                      <th key={record.id} className="border-b border-white/8 px-3 py-3 text-foreground">
                        {record.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {compareMetrics.map((metric) => (
                    <tr key={metric.label}>
                      <td className="border-b border-white/6 px-3 py-3 text-sm text-secondary">{metric.label}</td>
                      {compareRecords.map((record) => (
                        <td key={`${record.id}-${metric.label}`} className="border-b border-white/6 px-3 py-3 text-sm text-foreground">
                          {metric.select(record.id, compareRecords)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <section className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
        <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Queue manager</p>
        <div className="mt-4 grid gap-3 xl:grid-cols-3">
          {records.map((record) => (
            <button
              key={record.id}
              type="button"
              onClick={() => toggleCompare(record.id)}
              className={`border p-4 text-left transition-all ${
                compareIds.includes(record.id)
                  ? "border-emerald-400/25 bg-emerald-400/10"
                  : "border-white/8 bg-white/[0.03] hover:border-white/15 hover:bg-white/[0.06]"
              }`}
            >
              <p className="text-sm font-medium text-foreground">{record.name}</p>
              <p className="mt-1 text-xs text-secondary">{formatDate(record.createdAt)}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
