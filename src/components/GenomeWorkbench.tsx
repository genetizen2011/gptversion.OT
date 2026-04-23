"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpenCheck,
  Braces,
  Download,
  FolderHeart,
  GitCompareArrows,
  Keyboard,
  LoaderCircle,
  Save,
  WandSparkles,
} from "lucide-react";
import { ActionBar } from "@/components/ActionBar";
import { InsightCard } from "@/components/InsightCard";
import { SequenceEditor, type SequencePreset } from "@/components/SequenceEditor";
import { inspectSequenceInput } from "@/lib/analysis/engine";
import type { AnalysisResult } from "@/lib/analysis/types";
import { downloadTextFile, formatDate } from "@/lib/utils";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useGenomeStorage } from "@/hooks/useGenomeStorage";

const ResultDashboard = dynamic(() => import("@/components/ResultDashboard"), {
  ssr: false,
  loading: () => (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse border border-white/8 bg-panel/60 shadow-panel"
        />
      ))}
    </div>
  ),
});

const presets: SequencePreset[] = [
  {
    id: "guide-dense",
    label: "Guide-dense training locus",
    description: "Balanced composition with multiple NGG windows across both strands.",
    note: "Good for walkthroughs",
    sequence:
      "ATGGCCTTACCGGATGACCTGCGTACCGGTTGCTAGGCTTCCGATGGTGACCGGATCCGTTACCGTGGATGCCTACGGTGACTGGCTAGGCTTGACCGGATCCGTAGGCTTACCGTGGAGTTCGATGCTAGGCTACCGGTTGACCGGATGCTAGTTCGACCGGATGACCTTGGATCC",
  },
  {
    id: "at-rich",
    label: "AT-rich stress test",
    description: "Sparse GC background that shows how low-complexity windows drop in rank.",
    note: "Useful for specificity warnings",
    sequence:
      "ATATTTAATATTAATTTATATGGAATATTTAATATTAATTTATATGGAATATTTAATATTAATTTATATGGAATATTTAATATTAATTTATATGGATTTAATATTAATTTATATGGATTTAATATTAATTTATATGGAAATTTAATATTAATTTATATGGATTTAATATTAATTTATA",
  },
  {
    id: "mixed-context",
    label: "Mixed-context engineering fragment",
    description: "Longer synthetic fragment with repeats, clean guide windows, and several near matches.",
    note: "Good for compare mode",
    sequence:
      "CGTACCGGATGAGTCCGATGCCGTTAGGCTACCGATGCTTCCGGATGACTAGCGGATCCGTACCGGTTAGCTAGGCTTACGGTAGCCGATGTCGGTACCGGATGATCCGTTAGGCTTACCGATGCTAGGCTTACCGGATGACCGTTCGATGGTACCGGTTAGCTAGGATCCGTTACCGGATGATGCCGTAGGCTTACCGATGCTAGGCTA",
  },
];

function formatSequence(sequence: string) {
  return sequence
    .match(/.{1,60}/g)
    ?.map((line) => line.match(/.{1,10}/g)?.join(" ") ?? line)
    .join("\n") ?? "";
}

function toCsv(result: AnalysisResult) {
  const header = [
    "guide",
    "strand",
    "pam",
    "start",
    "end",
    "cutSite",
    "gcContent",
    "efficiencyScore",
    "riskScore",
    "overallScore",
    "riskLevel",
    "localHits",
  ];

  const rows = result.guides.map((guide) => [
    guide.guide,
    guide.strand,
    guide.pam,
    guide.start + 1,
    guide.end,
    guide.cutSite,
    guide.gcContent.toFixed(2),
    guide.efficiencyScore.toFixed(2),
    guide.riskScore.toFixed(2),
    guide.overallScore.toFixed(2),
    guide.riskLevel,
    guide.localHits.length,
  ]);

  return [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");
}

export function GenomeWorkbench({ requestedRecordId }: { requestedRecordId?: string | null }) {
  const initialSequence = presets[0].sequence;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [sequenceHistory, setSequenceHistory] = useState<string[]>([initialSequence]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [sequence, setSequence] = useState(initialSequence);
  const [activePresetId, setActivePresetId] = useState<string | null>(presets[0].id);
  const [leftWidth, setLeftWidth] = useState(45);
  const [dragging, setDragging] = useState(false);
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [selectedGuideId, setSelectedGuideId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const debouncedSequence = useDebouncedValue(sequence, 500);
  const {
    records,
    compareIds,
    preferences,
    hydrated,
    addRecord,
    toggleSaved,
    removeRecord,
    toggleCompare,
  } = useGenomeStorage();

  const sequenceSnapshot = useMemo(() => inspectSequenceInput(sequence), [sequence]);
  const activeRecord = useMemo(
    () => records.find((record) => record.id === activeRecordId) ?? null,
    [activeRecordId, records],
  );
  const activeRecordSaved = activeRecord?.saved ?? false;

  const applySequence = useCallback(
    (nextValue: string, source: "edit" | "preset" | "load" = "edit", presetId?: string) => {
      setSequence(nextValue);
      setSequenceHistory((current) => {
        const nextHistory = [...current.slice(0, historyIndex + 1), nextValue].slice(-40);
        const nextIndex = nextHistory.length - 1;
        setHistoryIndex(nextIndex);
        return nextHistory;
      });

      if (source !== "load") {
        setActiveRecordId(null);
      }

      setActivePresetId(source === "preset" ? presetId ?? null : null);
    },
    [historyIndex],
  );

  const runAnalysis = useCallback(
    async (mode: "auto" | "manual") => {
      if (sequenceSnapshot.cleanedSequence.length < 23) {
        setResult(null);
        setError("Enter at least 23 DNA bases so the platform can evaluate a 20 nt spacer plus PAM.");
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setIsAnalyzing(true);
      setError(null);

      try {
        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            sequence,
            settings: preferences.analysisSettings,
          }),
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Analysis request failed.");
        }

        const data = (await response.json()) as AnalysisResult;
        setResult(data);
        setSelectedGuideId(data.summary.bestGuideId);

        if (mode === "manual") {
          const record = addRecord(data, sequence, activePresetId ? `${presets.find((preset) => preset.id === activePresetId)?.label ?? "Analysis"} run` : undefined);
          setActiveRecordId(record.id);
        }
      } catch (requestError) {
        if ((requestError as Error).name === "AbortError") {
          return;
        }

        setError((requestError as Error).message);
      } finally {
        setIsAnalyzing(false);
      }
    },
    [activePresetId, addRecord, preferences.analysisSettings, sequence, sequenceSnapshot.cleanedSequence.length],
  );

  useEffect(() => {
    if (!preferences.autoAnalyze || !hydrated) {
      return;
    }

    const timeout = window.setTimeout(() => {
      void runAnalysis("auto");
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [debouncedSequence, hydrated, preferences.autoAnalyze, runAnalysis]);

  useEffect(() => {
    if (!hydrated || !requestedRecordId) {
      return;
    }

    const record = records.find((item) => item.id === requestedRecordId);
    if (!record) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setSequence(record.sequence);
      setSequenceHistory([record.sequence]);
      setHistoryIndex(0);
      setResult(record.result);
      setSelectedGuideId(record.result.summary.bestGuideId);
      setActiveRecordId(record.id);
    }, 0);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [hydrated, records, requestedRecordId]);

  useEffect(() => {
    if (!dragging) {
      return;
    }

    const handleMove = (event: PointerEvent) => {
      if (!containerRef.current) {
        return;
      }

      const bounds = containerRef.current.getBoundingClientRect();
      const nextLeftWidth = ((event.clientX - bounds.left) / bounds.width) * 100;
      setLeftWidth(Math.min(62, Math.max(34, nextLeftWidth)));
    };

    const handleUp = () => setDragging(false);

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);

    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragging]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const meta = event.metaKey || event.ctrlKey;

      if (meta && event.key === "Enter") {
        event.preventDefault();
        void runAnalysis("manual");
      }

      if (meta && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (!result) {
          return;
        }

        if (activeRecordId) {
          toggleSaved(activeRecordId);
        } else {
          const record = addRecord(result, sequence);
          toggleSaved(record.id);
          setActiveRecordId(record.id);
        }
      }

      if (meta && event.shiftKey && event.key.toLowerCase() === "e") {
        event.preventDefault();
        applySequence(presets[0].sequence, "preset", presets[0].id);
      }

      if (meta && event.key === "/") {
        event.preventDefault();
        setShortcutsOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeRecordId, addRecord, applySequence, result, runAnalysis, sequence, toggleSaved]);

  return (
    <div className="space-y-4">
      <ActionBar
        eyebrow="Workflow"
        title="Bench-ready CRISPR analysis"
        description="Load a training fragment or paste a target sequence, then walk from intake through scoring, local mismatch review, saving, compare mode, and export."
        meta={
          <div className="grid gap-2 text-sm text-secondary">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-2">
              {isAnalyzing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Braces className="h-4 w-4 text-sky-300" />}
              {isAnalyzing ? "Scoring current fragment" : `${sequenceSnapshot.validation.cleanedLength} bp ready`}
            </div>
            {result ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-2">
                <BookOpenCheck className="h-4 w-4 text-emerald-300" />
                Analyzed {formatDate(result.analyzedAt)}
              </div>
            ) : null}
          </div>
        }
        actions={[
          {
            label: "Analyze",
            icon: WandSparkles,
            onClick: () => void runAnalysis("manual"),
            shortcut: "Ctrl+Enter",
            tone: "primary",
          },
          {
            label: activeRecordSaved ? "Unsave run" : "Save run",
            icon: Save,
            onClick: () => {
              if (!result) {
                return;
              }

              if (activeRecordId) {
                toggleSaved(activeRecordId);
                return;
              }

              const record = addRecord(result, sequence);
              toggleSaved(record.id);
              setActiveRecordId(record.id);
            },
            shortcut: "Ctrl+S",
            disabled: !result,
          },
          {
            label: compareIds.includes(activeRecordId ?? "") ? "Remove compare" : "Add compare",
            icon: GitCompareArrows,
            onClick: () => {
              if (!result) {
                return;
              }

              let recordId = activeRecordId;
              if (!recordId) {
                const record = addRecord(result, sequence);
                recordId = record.id;
                setActiveRecordId(record.id);
              }
              toggleCompare(recordId);
            },
            disabled: !result,
          },
          {
            label: "Export CSV",
            icon: Download,
            onClick: () => {
              if (!result) {
                return;
              }
              downloadTextFile("crispr-guides.csv", toCsv(result), "text/csv;charset=utf-8");
            },
            disabled: !result,
          },
          {
            label: "Export JSON",
            icon: FolderHeart,
            onClick: () => {
              if (!result) {
                return;
              }
              downloadTextFile("crispr-analysis.json", JSON.stringify(result, null, 2), "application/json");
            },
            disabled: !result,
          },
          {
            label: "Shortcuts",
            icon: Keyboard,
            onClick: () => setShortcutsOpen(true),
            shortcut: "Ctrl+/",
          },
        ]}
      />

      <div ref={containerRef} className="hidden gap-4 lg:flex">
        <div style={{ width: `${leftWidth}%` }} className="space-y-4">
          <SequenceEditor
            value={sequence}
            cleanedSequence={sequenceSnapshot.cleanedSequence}
            validation={sequenceSnapshot.validation}
            presets={presets}
            activePresetId={activePresetId}
            analyzing={isAnalyzing}
            canUndo={historyIndex > 0}
            canRedo={historyIndex < sequenceHistory.length - 1}
            onChange={(nextValue) => applySequence(nextValue)}
            onAnalyze={() => void runAnalysis("manual")}
            onUndo={() => {
              if (historyIndex <= 0) {
                return;
              }

              const nextIndex = historyIndex - 1;
              setHistoryIndex(nextIndex);
              setSequence(sequenceHistory[nextIndex]);
              setActiveRecordId(null);
            }}
            onRedo={() => {
              if (historyIndex >= sequenceHistory.length - 1) {
                return;
              }

              const nextIndex = historyIndex + 1;
              setHistoryIndex(nextIndex);
              setSequence(sequenceHistory[nextIndex]);
              setActiveRecordId(null);
            }}
            onFormat={() => applySequence(formatSequence(sequenceSnapshot.cleanedSequence))}
            onClear={() => applySequence("")}
            onPresetSelect={(presetId) => {
              const preset = presets.find((item) => item.id === presetId);
              if (!preset) {
                return;
              }

              applySequence(preset.sequence, "preset", preset.id);
            }}
          />

          <section className="border border-white/8 bg-panel p-4 shadow-panel lg:p-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-muted">History</p>
                <h3 className="mt-1 text-lg font-semibold text-foreground">Recent runs</h3>
              </div>
              <p className="text-sm text-secondary">{records.length} stored</p>
            </div>

            <div className="mt-4 space-y-3">
              {records.length === 0 ? (
                <div className="border border-dashed border-white/12 bg-black/15 p-5 text-sm text-secondary">
                  Manual analyses appear here so you can revisit, compare, or save them later.
                </div>
              ) : (
                records.slice(0, 6).map((record) => (
                  <div key={record.id} className="border border-white/8 bg-white/[0.03] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium text-foreground">{record.name}</p>
                        <p className="mt-1 text-xs text-secondary">{formatDate(record.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-foreground">
                          {record.result.summary.overallScore.toFixed(1)}
                        </p>
                        <p className="text-xs text-secondary">top score</p>
                      </div>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSequence(record.sequence);
                          setSequenceHistory([record.sequence]);
                          setHistoryIndex(0);
                          setResult(record.result);
                          setSelectedGuideId(record.result.summary.bestGuideId);
                          setActiveRecordId(record.id);
                        }}
                        className="border border-white/8 bg-black/15 px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                      >
                        Load
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaved(record.id)}
                        className="border border-white/8 bg-black/15 px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                      >
                        {record.saved ? "Unsave" : "Save"}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(record.id)}
                        className="border border-white/8 bg-black/15 px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                      >
                        {compareIds.includes(record.id) ? "Unqueue" : "Queue compare"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeRecord(record.id)}
                        className="border border-white/8 bg-black/15 px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        <button
          type="button"
          aria-label="Resize panels"
          onPointerDown={() => setDragging(true)}
          className="group relative w-3 rounded-full bg-white/5 transition-colors hover:bg-white/10"
        >
          <span className="absolute left-1/2 top-1/2 h-16 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 group-hover:bg-emerald-300/60" />
        </button>

        <div className="min-w-0 flex-1 space-y-4">
          {error ? (
            <InsightCard
              tone="warning"
              title="Analysis blocked"
              description={error}
            />
          ) : null}

          {result ? (
            <ResultDashboard
              result={result}
              selectedGuideId={selectedGuideId}
              onSelectGuide={setSelectedGuideId}
              compactTrack={preferences.compactTrack}
              maxVisibleRows={preferences.maxVisibleRows}
            />
          ) : (
            <section className="border border-white/8 bg-panel p-5 shadow-panel">
              <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Onboarding</p>
              <h2 className="mt-1 text-xl font-semibold text-foreground">Start with a preset, then replace it with your own locus.</h2>
              <div className="mt-5 grid gap-4 xl:grid-cols-3">
                <InsightCard
                  tone="important"
                  title="1. Load context"
                  description="Use a fragment with enough flanking sequence to expose multiple PAMs and local similarity structure."
                />
                <InsightCard
                  tone="insight"
                  title="2. Rank before exporting"
                  description="The results panel sorts candidates and explains why the leading guide rose above the rest."
                />
                <InsightCard
                  tone="insight"
                  title="3. Save and compare"
                  description="Store manual runs, queue them for compare mode, and export CSV or JSON when the short list is ready."
                />
              </div>
            </section>
          )}
        </div>
      </div>

      <div className="space-y-4 lg:hidden">
        <SequenceEditor
          value={sequence}
          cleanedSequence={sequenceSnapshot.cleanedSequence}
          validation={sequenceSnapshot.validation}
          presets={presets}
          activePresetId={activePresetId}
          analyzing={isAnalyzing}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < sequenceHistory.length - 1}
          onChange={(nextValue) => applySequence(nextValue)}
          onAnalyze={() => void runAnalysis("manual")}
          onUndo={() => {
            if (historyIndex <= 0) {
              return;
            }

            const nextIndex = historyIndex - 1;
            setHistoryIndex(nextIndex);
            setSequence(sequenceHistory[nextIndex]);
          }}
          onRedo={() => {
            if (historyIndex >= sequenceHistory.length - 1) {
              return;
            }

            const nextIndex = historyIndex + 1;
            setHistoryIndex(nextIndex);
            setSequence(sequenceHistory[nextIndex]);
          }}
          onFormat={() => applySequence(formatSequence(sequenceSnapshot.cleanedSequence))}
          onClear={() => applySequence("")}
          onPresetSelect={(presetId) => {
            const preset = presets.find((item) => item.id === presetId);
            if (!preset) {
              return;
            }

            applySequence(preset.sequence, "preset", preset.id);
          }}
        />

        {error ? (
          <InsightCard tone="warning" title="Analysis blocked" description={error} />
        ) : null}

        {result ? (
          <ResultDashboard
            result={result}
            selectedGuideId={selectedGuideId}
            onSelectGuide={setSelectedGuideId}
            compactTrack={preferences.compactTrack}
            maxVisibleRows={preferences.maxVisibleRows}
          />
        ) : null}
      </div>

      {shortcutsOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-xl border border-white/10 bg-panel p-5 shadow-panel">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Keyboard shortcuts</p>
                <h2 className="mt-1 text-lg font-semibold text-foreground">Fast path through the workbench</h2>
              </div>
              <button
                type="button"
                onClick={() => setShortcutsOpen(false)}
                className="border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
              >
                Close
              </button>
            </div>
            <div className="mt-5 grid gap-3">
              {[
                ["Ctrl/Cmd + Enter", "Run a manual analysis and place the result in history."],
                ["Ctrl/Cmd + S", "Save or unsave the active manual run."],
                ["Ctrl/Cmd + Shift + E", "Reload the primary training preset."],
                ["Ctrl/Cmd + /", "Toggle this shortcut sheet."],
              ].map(([shortcut, description]) => (
                <div key={shortcut} className="flex items-start justify-between gap-4 border border-white/8 bg-white/[0.03] p-4">
                  <p className="rounded-md border border-white/8 bg-black/15 px-3 py-2 text-xs uppercase tracking-[0.2em] text-muted">
                    {shortcut}
                  </p>
                  <p className="max-w-md text-sm leading-6 text-secondary">{description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
