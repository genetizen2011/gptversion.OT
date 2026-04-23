"use client";

import { RotateCcw } from "lucide-react";
import { getDefaultAnalysisSettings } from "@/lib/analysis/engine";
import { useGenomeStorage } from "@/hooks/useGenomeStorage";

export function SettingsWorkspace() {
  const { preferences, setPreferences } = useGenomeStorage();
  const defaults = getDefaultAnalysisSettings();

  return (
    <div className="space-y-4">
      <section className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Settings</p>
            <h1 className="mt-1 text-3xl font-semibold text-foreground">Workspace defaults</h1>
            <p className="mt-4 max-w-3xl text-sm leading-7 text-secondary">
              These preferences are stored locally so the deployed app stays fully functional without requiring external secrets or a hosted database.
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setPreferences({
                autoAnalyze: true,
                showHints: true,
                compactTrack: false,
                maxVisibleRows: 12,
                analysisSettings: defaults,
              })
            }
            className="inline-flex items-center gap-2 border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-foreground transition-colors hover:border-white/15 hover:bg-white/[0.06]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset defaults
          </button>
        </div>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1fr_1fr]">
        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Workspace behavior</p>
          <div className="mt-5 space-y-4">
            {[
              {
                label: "Auto-analyze after debounce",
                checked: preferences.autoAnalyze,
                onChange: (checked: boolean) =>
                  setPreferences((current) => ({
                    ...current,
                    autoAnalyze: checked,
                  })),
              },
              {
                label: "Show onboarding hints",
                checked: preferences.showHints,
                onChange: (checked: boolean) =>
                  setPreferences((current) => ({
                    ...current,
                    showHints: checked,
                  })),
              },
              {
                label: "Compact visualization track",
                checked: preferences.compactTrack,
                onChange: (checked: boolean) =>
                  setPreferences((current) => ({
                    ...current,
                    compactTrack: checked,
                  })),
              },
            ].map((setting) => (
              <label
                key={setting.label}
                className="flex items-center justify-between gap-4 border border-white/8 bg-white/[0.03] px-4 py-4"
              >
                <span className="text-sm text-foreground">{setting.label}</span>
                <input
                  type="checkbox"
                  checked={setting.checked}
                  onChange={(event) => setting.onChange(event.target.checked)}
                  className="h-4 w-4 accent-emerald-400"
                />
              </label>
            ))}
          </div>

          <div className="mt-5 border border-white/8 bg-white/[0.03] p-4">
            <label className="block text-sm font-medium text-foreground">Visible guide rows</label>
            <input
              type="range"
              min={6}
              max={20}
              step={1}
              value={preferences.maxVisibleRows}
              onChange={(event) =>
                setPreferences((current) => ({
                  ...current,
                  maxVisibleRows: Number(event.target.value),
                }))
              }
              className="mt-3 w-full accent-emerald-400"
            />
            <p className="mt-2 text-sm text-secondary">
              Showing up to {preferences.maxVisibleRows} rows in the ranking table.
            </p>
          </div>
        </div>

        <div className="border border-white/8 bg-panel p-5 shadow-panel lg:p-6">
          <p className="text-[11px] uppercase tracking-[0.32em] text-muted">Analysis heuristics</p>
          <div className="mt-5 grid gap-4">
            {[
              {
                label: "Minimum preferred GC",
                value: preferences.analysisSettings.gcMin,
                min: 20,
                max: 60,
                onChange: (value: number) =>
                  setPreferences((current) => ({
                    ...current,
                    analysisSettings: {
                      ...current.analysisSettings,
                      gcMin: value,
                    },
                  })),
              },
              {
                label: "Maximum preferred GC",
                value: preferences.analysisSettings.gcMax,
                min: 45,
                max: 80,
                onChange: (value: number) =>
                  setPreferences((current) => ({
                    ...current,
                    analysisSettings: {
                      ...current.analysisSettings,
                      gcMax: value,
                    },
                  })),
              },
              {
                label: "Local mismatch threshold",
                value: preferences.analysisSettings.mismatchThreshold,
                min: 1,
                max: 5,
                onChange: (value: number) =>
                  setPreferences((current) => ({
                    ...current,
                    analysisSettings: {
                      ...current.analysisSettings,
                      mismatchThreshold: value,
                    },
                  })),
              },
            ].map((control) => (
              <div key={control.label} className="border border-white/8 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-medium text-foreground">{control.label}</label>
                  <span className="sequence-font text-sm text-foreground">{control.value}</span>
                </div>
                <input
                  type="range"
                  min={control.min}
                  max={control.max}
                  value={control.value}
                  onChange={(event) => control.onChange(Number(event.target.value))}
                  className="mt-3 w-full accent-emerald-400"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
