"use client";

import { useMemo, useState } from "react";
import { ArrowDownUp, Copy, Search } from "lucide-react";
import type { GuideCandidate } from "@/lib/analysis/types";
import { copyText, formatPercent } from "@/lib/utils";
import { RiskBadge } from "./RiskBadge";
import { Tooltip } from "./Tooltip";

type SortKey = "overallScore" | "efficiencyScore" | "riskScore" | "gcContent";

interface GuideTableProps {
  guides: GuideCandidate[];
  selectedGuideId: string | null;
  onSelectGuide: (guideId: string) => void;
  maxRows: number;
}

const columnLabels: Record<SortKey, string> = {
  overallScore: "Overall",
  efficiencyScore: "Efficiency",
  riskScore: "Risk",
  gcContent: "GC %",
};

export function GuideTable({
  guides,
  selectedGuideId,
  onSelectGuide,
  maxRows,
}: GuideTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>("overallScore");
  const [descending, setDescending] = useState(sortKey !== "riskScore");
  const [riskFilter, setRiskFilter] = useState<"all" | "low" | "medium" | "high">("all");
  const [strandFilter, setStrandFilter] = useState<"all" | "+" | "-">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const visibleGuides = useMemo(() => {
    return guides
      .filter((guide) => {
        if (riskFilter !== "all" && guide.riskLevel !== riskFilter) {
          return false;
        }

        if (strandFilter !== "all" && guide.strand !== strandFilter) {
          return false;
        }

        if (searchTerm.trim()) {
          return guide.guide.includes(searchTerm.trim().toUpperCase());
        }

        return true;
      })
      .sort((left, right) => {
        const direction = descending ? -1 : 1;
        const comparison = left[sortKey] < right[sortKey] ? 1 : left[sortKey] > right[sortKey] ? -1 : 0;
        return comparison * direction;
      })
      .slice(0, maxRows);
  }, [descending, guides, maxRows, riskFilter, searchTerm, sortKey, strandFilter]);

  return (
    <section className="border border-white/8 bg-panel p-4 shadow-panel lg:p-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Guide table</p>
          <h3 className="mt-1 text-lg font-semibold text-foreground">Sortable candidate ranking</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-secondary">
            Filter by strand or risk band, then click a row to update the visualization and insight context.
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-4">
          <label className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-secondary">
            <Search className="h-4 w-4" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Guide motif"
              className="w-full bg-transparent text-foreground outline-none placeholder:text-secondary/60"
            />
          </label>
          <select
            value={riskFilter}
            onChange={(event) => setRiskFilter(event.target.value as typeof riskFilter)}
            className="border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground outline-none"
          >
            <option value="all">All risks</option>
            <option value="low">Low risk</option>
            <option value="medium">Medium risk</option>
            <option value="high">High risk</option>
          </select>
          <select
            value={strandFilter}
            onChange={(event) => setStrandFilter(event.target.value as typeof strandFilter)}
            className="border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground outline-none"
          >
            <option value="all">Both strands</option>
            <option value="+">Plus strand</option>
            <option value="-">Minus strand</option>
          </select>
          <button
            type="button"
            onClick={() => setDescending((current) => !current)}
            className="inline-flex items-center justify-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
          >
            <ArrowDownUp className="h-4 w-4" />
            {descending ? "Descending" : "Ascending"}
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr className="text-xs uppercase tracking-[0.2em] text-muted">
              <th className="border-b border-white/8 px-3 py-3">Guide</th>
              <th className="border-b border-white/8 px-3 py-3">Strand</th>
              {(["gcContent", "efficiencyScore", "riskScore", "overallScore"] as SortKey[]).map(
                (key) => (
                  <th key={key} className="border-b border-white/8 px-3 py-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (sortKey === key) {
                          setDescending((current) => !current);
                          return;
                        }

                        setSortKey(key);
                        setDescending(key !== "riskScore");
                      }}
                      className="inline-flex items-center gap-2 text-left text-xs uppercase tracking-[0.2em] text-muted transition-colors hover:text-foreground"
                    >
                      {columnLabels[key]}
                    </button>
                  </th>
                ),
              )}
              <th className="border-b border-white/8 px-3 py-3">
                <span className="inline-flex items-center gap-2">
                  Risk band
                  <Tooltip content="Risk reflects local sequence similarity, composition, and repeat-aware heuristics. Lower is generally better." />
                </span>
              </th>
              <th className="border-b border-white/8 px-3 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {visibleGuides.map((guide) => (
              <tr
                key={guide.id}
                className="cursor-pointer text-sm text-secondary transition-colors hover:bg-white/[0.04]"
                onClick={() => onSelectGuide(guide.id)}
              >
                <td className="border-b border-white/6 px-3 py-3">
                  <div>
                    <p className="sequence-font text-sm font-medium tracking-[0.12em] text-foreground">
                      {guide.guide}
                    </p>
                    <p className="mt-1 text-xs text-secondary">
                      PAM {guide.pam} • bases {guide.start + 1}-{guide.end}
                    </p>
                  </div>
                </td>
                <td className="border-b border-white/6 px-3 py-3 text-foreground">{guide.strand}</td>
                <td className="border-b border-white/6 px-3 py-3 text-foreground">
                  {formatPercent(guide.gcContent)}
                </td>
                <td className="border-b border-white/6 px-3 py-3 text-foreground">
                  {guide.efficiencyScore.toFixed(1)}
                </td>
                <td className="border-b border-white/6 px-3 py-3 text-foreground">
                  {guide.riskScore.toFixed(1)}
                </td>
                <td className="border-b border-white/6 px-3 py-3 text-foreground">
                  <span className={guide.id === selectedGuideId ? "font-semibold text-emerald-200" : ""}>
                    {guide.overallScore.toFixed(1)}
                  </span>
                </td>
                <td className="border-b border-white/6 px-3 py-3">
                  <RiskBadge level={guide.riskLevel} />
                </td>
                <td className="border-b border-white/6 px-3 py-3">
                  <button
                    type="button"
                    onClick={async (event) => {
                      event.stopPropagation();
                      await copyText(guide.guide);
                    }}
                    className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-xs text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {visibleGuides.length === 0 ? (
        <div className="mt-4 border border-dashed border-white/12 bg-black/15 p-6 text-center text-sm text-secondary">
          No guides matched the current filters.
        </div>
      ) : null}
    </section>
  );
}
