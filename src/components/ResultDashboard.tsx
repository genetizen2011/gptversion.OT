"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Copy,
  LayoutPanelTop,
  Lightbulb,
  ShieldAlert,
  Target,
} from "lucide-react";
import type { AnalysisResult, GuideCandidate } from "@/lib/analysis/types";
import { copyText, formatPercent } from "@/lib/utils";
import { GuideTable } from "./GuideTable";
import { InsightCard } from "./InsightCard";
import { RiskBadge } from "./RiskBadge";
import { Tooltip } from "./Tooltip";

interface ResultDashboardProps {
  result: AnalysisResult;
  selectedGuideId: string | null;
  onSelectGuide: (guideId: string) => void;
  compactTrack?: boolean;
  maxVisibleRows: number;
}

interface CollapsibleSectionProps {
  title: string;
  description: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function CollapsibleSection({
  title,
  description,
  defaultOpen = true,
  children,
}: CollapsibleSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <section className="border border-white/8 bg-panel p-4 shadow-panel lg:p-5">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        className="flex w-full items-start justify-between gap-4 text-left"
      >
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">{title}</p>
          <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
        </div>
        <span className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg border border-white/8 bg-white/[0.03] text-secondary">
          {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </span>
      </button>
      {open ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

function MetricBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3 text-sm">
        <span className="text-secondary">{label}</span>
        <span className="sequence-font text-foreground">{value.toFixed(1)}</span>
      </div>
      <div className="h-2 overflow-hidden bg-white/6">
        <div
          className="h-full bg-[linear-gradient(90deg,rgba(59,130,246,0.8),rgba(52,211,153,0.9))]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function SequenceTrack({
  guides,
  selectedGuide,
  sequenceLength,
  compact = false,
}: {
  guides: GuideCandidate[];
  selectedGuide: GuideCandidate | null;
  sequenceLength: number;
  compact?: boolean;
}) {
  const heightClass = compact ? "h-28" : "h-40";

  return (
    <div className={`relative ${heightClass} overflow-hidden border border-white/8 bg-black/20 p-4`}>
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted">
        <span>1</span>
        <span>{sequenceLength.toLocaleString()} bp</span>
      </div>

      <div className="relative mt-6 h-12 rounded-full bg-white/[0.04]">
        {guides.map((guide) => {
          const left = (guide.start / sequenceLength) * 100;
          const width = Math.max(((guide.end - guide.start) / sequenceLength) * 100, 1.5);
          const selected = selectedGuide?.id === guide.id;
          const tone =
            guide.riskLevel === "low"
              ? "rgba(52,211,153,0.82)"
              : guide.riskLevel === "medium"
                ? "rgba(245,158,11,0.82)"
                : "rgba(244,63,94,0.82)";

          return (
            <div
              key={guide.id}
              className="absolute top-1/2 h-5 -translate-y-1/2 rounded-full"
              style={{
                left: `${left}%`,
                width: `${width}%`,
                background: tone,
                boxShadow: selected ? "0 0 0 2px rgba(229,231,235,0.9)" : "none",
              }}
            />
          );
        })}
      </div>

      {selectedGuide ? (
        <div className="mt-5 grid gap-3 md:grid-cols-3">
          <div className="border border-white/8 bg-white/[0.03] px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Selected guide</p>
            <p className="sequence-font mt-2 text-sm tracking-[0.14em] text-foreground">
              {selectedGuide.guide}
            </p>
          </div>
          <div className="border border-white/8 bg-white/[0.03] px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Cut site</p>
            <p className="mt-2 text-sm font-medium text-foreground">Base {selectedGuide.cutSite}</p>
          </div>
          <div className="border border-white/8 bg-white/[0.03] px-3 py-3">
            <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Local near matches</p>
            <p className="mt-2 text-sm font-medium text-foreground">
              {selectedGuide.localHits.length} windows
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function ResultDashboard({
  result,
  selectedGuideId,
  onSelectGuide,
  compactTrack,
  maxVisibleRows,
}: ResultDashboardProps) {
  const selectedGuide = useMemo(
    () =>
      result.guides.find((guide) => guide.id === selectedGuideId) ??
      result.guides.find((guide) => guide.id === result.summary.bestGuideId) ??
      result.guides[0] ??
      null,
    [result.guides, result.summary.bestGuideId, selectedGuideId],
  );

  return (
    <div className="space-y-4">
      <section className="grid gap-4 xl:grid-cols-[1.4fr_1fr_1fr]">
        <div className="border border-white/8 bg-panel p-5 shadow-panel">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Summary</p>
              <h2 className="mt-1 text-xl font-semibold text-foreground">Best guide snapshot</h2>
              <p className="mt-2 text-sm leading-6 text-secondary">
                The current leader is ranked from local composition and specificity-aware heuristics. Treat it as a shortlist accelerator, not the final biological truth.
              </p>
            </div>
            {selectedGuide ? <RiskBadge level={selectedGuide.riskLevel} /> : null}
          </div>

          {selectedGuide ? (
            <div className="mt-5 space-y-4">
              <div className="border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.24em] text-muted">Guide sequence</p>
                    <p className="sequence-font mt-2 text-lg tracking-[0.18em] text-foreground">
                      {selectedGuide.guide}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await copyText(selectedGuide.guide);
                    }}
                    className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    <Copy className="h-4 w-4" />
                    Copy
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {[
                    {
                      label: "GC",
                      value: formatPercent(selectedGuide.gcContent),
                    },
                    {
                      label: "PAM",
                      value: selectedGuide.pam,
                    },
                    {
                      label: "Cut site",
                      value: `${selectedGuide.cutSite}`,
                    },
                  ].map((item) => (
                    <div key={item.label} className="border border-white/8 bg-black/15 px-3 py-3">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-muted">{item.label}</p>
                      <p className="mt-2 text-sm font-medium text-foreground">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <MetricBar label="Overall score" value={selectedGuide.overallScore} />
                <MetricBar label="Efficiency" value={selectedGuide.efficiencyScore} />
                <MetricBar label="Local specificity" value={selectedGuide.breakdown.localSpecificity} />
                <MetricBar label="Self-complementarity control" value={selectedGuide.breakdown.selfComplementarity} />
              </div>
            </div>
          ) : (
            <div className="mt-5 border border-dashed border-white/12 bg-black/15 p-6 text-sm text-secondary">
              No guides were ranked for this fragment.
            </div>
          )}
        </div>

        <div className="border border-white/8 bg-panel p-5 shadow-panel">
          <div className="flex items-start gap-3">
            <Target className="mt-1 h-5 w-5 text-emerald-300" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Run health</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Guide coverage</h3>
            </div>
          </div>
          <div className="mt-5 grid gap-3">
            {[
              {
                label: "Candidate guides",
                value: result.summary.totalGuides,
              },
              {
                label: "Low risk",
                value: result.summary.lowRiskGuides,
              },
              {
                label: "Medium risk",
                value: result.summary.mediumRiskGuides,
              },
              {
                label: "High risk",
                value: result.summary.highRiskGuides,
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="flex items-center justify-between gap-4 border border-white/8 bg-white/[0.03] px-4 py-3"
              >
                <span className="text-sm text-secondary">{metric.label}</span>
                <span className="sequence-font text-sm font-medium text-foreground">
                  {metric.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="border border-white/8 bg-panel p-5 shadow-panel">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-1 h-5 w-5 text-amber-300" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Recommendations</p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Next actions</h3>
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {result.summary.recommendations.map((recommendation) => (
              <div key={recommendation} className="border border-white/8 bg-white/[0.03] p-4">
                <p className="text-sm leading-6 text-secondary">{recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <GuideTable
        guides={result.guides}
        selectedGuideId={selectedGuide?.id ?? null}
        onSelectGuide={onSelectGuide}
        maxRows={maxVisibleRows}
      />

      <CollapsibleSection
        title="Visualization"
        description="Sequence-level placement, selected guide footprint, and local mismatch context tied directly to the current ranking."
      >
        <SequenceTrack
          guides={result.guides}
          selectedGuide={selectedGuide}
          sequenceLength={result.cleanedSequence.length}
          compact={compactTrack}
        />

        {selectedGuide ? (
          <div className="mt-5 grid gap-4 xl:grid-cols-[1.2fr_1fr]">
            <div className="border border-white/8 bg-white/[0.03] p-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Local near matches</p>
                  <p className="mt-1 text-sm text-secondary">
                    Exact within-fragment mismatches for the selected guide. These are local proxies, not whole-genome hits.
                  </p>
                </div>
                <Tooltip content="Mismatch positions are indexed from the 5' end of the displayed spacer sequence." />
              </div>
              <div className="mt-4 grid gap-3">
                {selectedGuide.localHits.length === 0 ? (
                  <div className="border border-dashed border-white/12 bg-black/15 p-4 text-sm text-secondary">
                    No local near-match windows were detected within the configured mismatch threshold.
                  </div>
                ) : (
                  selectedGuide.localHits.map((hit) => (
                    <div
                      key={`${hit.strand}-${hit.position}-${hit.sequence}`}
                      className="border border-white/8 bg-black/15 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="sequence-font text-sm tracking-[0.12em] text-foreground">
                            {hit.sequence}
                          </p>
                          <p className="mt-2 text-xs text-secondary">
                            Strand {hit.strand} • base {hit.position + 1} • {hit.mismatches} mismatches
                          </p>
                        </div>
                        <p className="text-xs text-secondary">
                          positions {hit.mismatchPositions.map((position) => position + 1).join(", ")}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="border border-white/8 bg-white/[0.03] p-4">
              <div className="flex items-start gap-3">
                <LayoutPanelTop className="mt-1 h-4 w-4 text-sky-300" />
                <div>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Breakdown</p>
                  <h4 className="mt-1 text-sm font-semibold text-foreground">Why this guide ranks here</h4>
                </div>
              </div>

              <div className="mt-4 space-y-4">
                <MetricBar label="GC balance" value={selectedGuide.breakdown.gcBalance} />
                <MetricBar label="Complexity" value={selectedGuide.breakdown.sequenceComplexity} />
                <MetricBar
                  label="Homopolymer control"
                  value={selectedGuide.breakdown.homopolymerControl}
                />
                <MetricBar label="PAM support" value={selectedGuide.breakdown.pamSupport} />
              </div>
            </div>
          </div>
        ) : null}
      </CollapsibleSection>

      <CollapsibleSection
        title="Insights"
        description="Interpretive notes, practical warnings, and platform limitations that should travel with the scores."
      >
        <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            {result.insights.map((insight) => (
              <InsightCard
                key={`${insight.title}-${insight.description}`}
                tone={insight.tone}
                title={insight.title}
                description={insight.description}
              />
            ))}

            {selectedGuide ? (
              <div className="border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-start gap-3">
                  <Lightbulb className="mt-1 h-4 w-4 text-emerald-300" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">Selected guide warnings</p>
                    <div className="mt-3 space-y-3">
                      {selectedGuide.warnings.map((warning) => (
                        <p
                          key={warning}
                          className="border border-white/8 bg-black/15 px-3 py-3 text-sm leading-6 text-secondary"
                        >
                          {warning}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-4">
            <div className="border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Quick insights</p>
              <div className="mt-3 space-y-3">
                {result.summary.quickInsights.map((insight) => (
                  <p key={insight} className="border border-white/8 bg-black/15 px-3 py-3 text-sm leading-6 text-secondary">
                    {insight}
                  </p>
                ))}
              </div>
            </div>

            <div className="border border-white/8 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-[0.2em] text-muted">Limitations</p>
              <div className="mt-3 space-y-3">
                {result.limitations.map((limitation) => (
                  <p
                    key={limitation}
                    className="border border-white/8 bg-black/15 px-3 py-3 text-sm leading-6 text-secondary"
                  >
                    {limitation}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CollapsibleSection>
    </div>
  );
}
