"use client";

import { useMemo, useRef } from "react";
import {
  Eraser,
  FlaskConical,
  RotateCcw,
  RotateCw,
  Sparkles,
  Wand2,
} from "lucide-react";
import type { SequenceValidation } from "@/lib/analysis/types";
import { sanitizeSequenceInput } from "@/lib/analysis/engine";
import { cn } from "@/lib/utils";

export interface SequencePreset {
  id: string;
  label: string;
  description: string;
  note: string;
  sequence: string;
}

interface SequenceEditorProps {
  value: string;
  cleanedSequence: string;
  validation: SequenceValidation;
  presets: SequencePreset[];
  activePresetId: string | null;
  analyzing: boolean;
  canUndo: boolean;
  canRedo: boolean;
  onChange: (value: string) => void;
  onAnalyze: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onFormat: () => void;
  onClear: () => void;
  onPresetSelect: (presetId: string) => void;
}

function getPamCharacterIndices(cleanedSequence: string) {
  const indices = new Set<number>();

  for (let index = 0; index <= cleanedSequence.length - 3; index += 1) {
    const segment = cleanedSequence.slice(index, index + 3);
    if (/^[ACGT]GG$/.test(segment) || /^CC[ACGT]$/.test(segment)) {
      indices.add(index);
      indices.add(index + 1);
      indices.add(index + 2);
    }
  }

  return indices;
}

export function SequenceEditor({
  value,
  cleanedSequence,
  validation,
  presets,
  activePresetId,
  analyzing,
  canUndo,
  canRedo,
  onChange,
  onAnalyze,
  onUndo,
  onRedo,
  onFormat,
  onClear,
  onPresetSelect,
}: SequenceEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const preRef = useRef<HTMLPreElement | null>(null);
  const pamIndices = useMemo(() => getPamCharacterIndices(cleanedSequence), [cleanedSequence]);

  const highlightedContent = useMemo(() => {
    if (!value) {
      return (
        <span className="text-secondary/60">
          Paste a DNA fragment here or load a preset to begin the guide scan.
        </span>
      );
    }

    let cleanIndex = -1;
    const sanitized = sanitizeSequenceInput(value);

    return sanitized.split("").map((character, index) => {
      let className = "text-slate-200";

      if (character.trim() === "") {
        return <span key={`${character}-${index}`}>{character}</span>;
      }

      const isDnaCharacter = /[ACGTN]/.test(character);

      if (isDnaCharacter) {
        cleanIndex += 1;
      }

      if (!isDnaCharacter) {
        className = "rounded-sm bg-rose-500/15 text-rose-200";
      } else if (character === "N") {
        className = "rounded-sm bg-amber-400/12 text-amber-100";
      } else if (pamIndices.has(cleanIndex)) {
        className = "rounded-sm bg-emerald-400/18 text-emerald-100";
      } else if (character === "G" || character === "C") {
        className = "text-sky-100";
      }

      return (
        <span key={`${character}-${index}`} className={className}>
          {character}
        </span>
      );
    });
  }, [pamIndices, value]);

  return (
    <section className="border border-white/8 bg-panel p-4 shadow-panel lg:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Sequence editor</p>
            <h2 className="mt-1 text-lg font-semibold text-foreground">Target region intake</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">
              The editor highlights NGG-compatible PAM neighborhoods, flags non-DNA symbols, and keeps the sequence in a monospace clinical layout.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              className="inline-flex items-center justify-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" />
              Undo
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              className="inline-flex items-center justify-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCw className="h-4 w-4" />
              Redo
            </button>
            <button
              type="button"
              onClick={onFormat}
              className="inline-flex items-center justify-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
            >
              <Wand2 className="h-4 w-4" />
              Format
            </button>
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center justify-center gap-2 border border-white/8 bg-white/[0.03] px-3 py-2 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
            >
              <Eraser className="h-4 w-4" />
              Clear
            </button>
          </div>
        </div>

        <div className="grid gap-2 xl:grid-cols-3">
          {presets.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => onPresetSelect(preset.id)}
              className={cn(
                "border p-3 text-left transition-all",
                activePresetId === preset.id
                  ? "border-emerald-400/25 bg-emerald-400/10"
                  : "border-white/8 bg-white/[0.03] hover:border-white/14 hover:bg-white/[0.05]",
              )}
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{preset.label}</p>
                  <p className="mt-1 text-xs leading-5 text-secondary">{preset.description}</p>
                </div>
                <Sparkles className="h-4 w-4 shrink-0 text-secondary" />
              </div>
              <p className="mt-3 text-xs uppercase tracking-[0.28em] text-muted">{preset.note}</p>
            </button>
          ))}
        </div>

        <div className="border border-white/8 bg-black/20">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/8 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-secondary">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5">
                {validation.cleanedLength} bp clean
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5">
                {validation.pamSites} PAM-like motifs
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/8 bg-white/[0.03] px-3 py-1.5">
                {validation.invalidCharacterCount} invalid symbols
              </span>
            </div>
            <button
              type="button"
              onClick={onAnalyze}
              className="inline-flex items-center gap-2 border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-emerald-300/35 hover:bg-emerald-400/14"
            >
              <FlaskConical className="h-4 w-4" />
              {analyzing ? "Analyzing..." : "Analyze sequence"}
            </button>
          </div>

          <div className="relative h-[420px] overflow-hidden">
            <pre
              ref={preRef}
              aria-hidden="true"
              className="sequence-font absolute inset-0 overflow-auto px-4 py-4 text-sm leading-7 tracking-[0.06em]"
            >
              {highlightedContent}
            </pre>
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onPaste={(event) => {
                event.preventDefault();
                const cleanedPaste = sanitizeSequenceInput(event.clipboardData.getData("text"))
                  .replace(/[^ACGTN]/g, "")
                  .trim();
                const textarea = event.currentTarget;
                const start = textarea.selectionStart;
                const end = textarea.selectionEnd;
                const nextValue = `${value.slice(0, start)}${cleanedPaste}${value.slice(end)}`;
                onChange(nextValue);
              }}
              onScroll={(event) => {
                if (preRef.current) {
                  preRef.current.scrollTop = event.currentTarget.scrollTop;
                  preRef.current.scrollLeft = event.currentTarget.scrollLeft;
                }
              }}
              spellCheck={false}
              className="sequence-font absolute inset-0 resize-none bg-transparent px-4 py-4 text-sm leading-7 tracking-[0.06em] text-transparent caret-emerald-300 outline-none selection:bg-sky-400/20"
              placeholder="Paste a DNA fragment here"
            />
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Validation</p>
            <div className="mt-3 space-y-2 text-sm text-secondary">
              {validation.notes.map((note) => (
                <div key={note.title} className="rounded-lg border border-white/8 bg-black/15 p-3">
                  <p className="font-medium text-foreground">{note.title}</p>
                  <p className="mt-1 leading-6">{note.description}</p>
                </div>
              ))}
              {validation.notes.length === 0 ? (
                <p className="rounded-lg border border-emerald-400/20 bg-emerald-400/8 p-3 text-emerald-100">
                  Input looks clean. The fragment is ready for scoring.
                </p>
              ) : null}
            </div>
          </div>

          <div className="border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Sequence stats</p>
            <div className="mt-4 space-y-4">
              {[
                {
                  label: "Raw length",
                  value: `${value.length} chars`,
                },
                {
                  label: "Guide windows",
                  value: `${validation.guideWindows}`,
                },
                {
                  label: "DNA only ratio",
                  value:
                    value.length === 0
                      ? "0%"
                      : `${((validation.cleanedLength / value.length) * 100).toFixed(1)}%`,
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <p className="text-sm text-secondary">{item.label}</p>
                  <p className="sequence-font text-sm font-medium text-foreground">{item.value}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-white/8 bg-white/[0.03] p-4">
            <p className="text-[11px] uppercase tracking-[0.28em] text-muted">Input hints</p>
            <div className="mt-3 space-y-3 text-sm leading-6 text-secondary">
              <p className="rounded-lg border border-white/8 bg-black/15 p-3">
                Paste events auto-clean whitespace and RNA U bases into DNA T bases.
              </p>
              <p className="rounded-lg border border-white/8 bg-black/15 p-3">
                Green highlights mark NGG-facing neighborhoods. Red highlights mark symbols excluded from scoring.
              </p>
              <p className="rounded-lg border border-white/8 bg-black/15 p-3">
                Use grouped formatting before sharing a sequence with colleagues or pasting into notebooks.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
