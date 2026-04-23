"use client";

import { useCallback, useMemo } from "react";
import { getDefaultAnalysisSettings } from "@/lib/analysis/engine";
import type { AnalysisResult, AnalysisSettings } from "@/lib/analysis/types";
import { slugify } from "@/lib/utils";
import { usePersistentState } from "./usePersistentState";

export interface StoredAnalysisRecord {
  id: string;
  name: string;
  createdAt: string;
  sequence: string;
  result: AnalysisResult;
  saved: boolean;
}

export interface AppPreferences {
  autoAnalyze: boolean;
  showHints: boolean;
  compactTrack: boolean;
  maxVisibleRows: number;
  analysisSettings: AnalysisSettings;
}

const ANALYSIS_HISTORY_KEY = "genome-workbench-history-v1";
const COMPARE_QUEUE_KEY = "genome-workbench-compare-v1";
const PREFERENCES_KEY = "genome-workbench-preferences-v1";

const defaultPreferences: AppPreferences = {
  autoAnalyze: true,
  showHints: true,
  compactTrack: false,
  maxVisibleRows: 12,
  analysisSettings: getDefaultAnalysisSettings(),
};

export function useGenomeStorage() {
  const {
    value: records,
    setValue: setRecords,
    hydrated,
  } = usePersistentState<StoredAnalysisRecord[]>(ANALYSIS_HISTORY_KEY, []);
  const { value: compareIds, setValue: setCompareIds } = usePersistentState<string[]>(
    COMPARE_QUEUE_KEY,
    [],
  );
  const { value: preferences, setValue: setPreferences } = usePersistentState<AppPreferences>(
    PREFERENCES_KEY,
    defaultPreferences,
  );

  const addRecord = useCallback(
    (result: AnalysisResult, sequence: string, name?: string) => {
      const createdAt = new Date().toISOString();
      const fallbackName = `Run ${new Date(createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })} ${new Date(createdAt).toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })}`;
      const record: StoredAnalysisRecord = {
        id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : slugify(createdAt),
        name: name?.trim() || fallbackName,
        createdAt,
        sequence,
        result,
        saved: false,
      };

      setRecords((current) => [record, ...current.filter((item) => item.result.analyzedAt !== result.analyzedAt)].slice(0, 24));
      return record;
    },
    [setRecords],
  );

  const toggleSaved = useCallback(
    (id: string) => {
      setRecords((current) =>
        current.map((record) =>
          record.id === id
            ? {
                ...record,
                saved: !record.saved,
              }
            : record,
        ),
      );
    },
    [setRecords],
  );

  const renameRecord = useCallback(
    (id: string, nextName: string) => {
      setRecords((current) =>
        current.map((record) =>
          record.id === id
            ? {
                ...record,
                name: nextName.trim() || record.name,
              }
            : record,
        ),
      );
    },
    [setRecords],
  );

  const removeRecord = useCallback(
    (id: string) => {
      setRecords((current) => current.filter((record) => record.id !== id));
      setCompareIds((current) => current.filter((recordId) => recordId !== id));
    },
    [setCompareIds, setRecords],
  );

  const toggleCompare = useCallback(
    (id: string) => {
      setCompareIds((current) => {
        if (current.includes(id)) {
          return current.filter((recordId) => recordId !== id);
        }

        return [...current, id].slice(-3);
      });
    },
    [setCompareIds],
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
  }, [setCompareIds]);

  const savedRecords = useMemo(() => records.filter((record) => record.saved), [records]);
  const compareRecords = useMemo(
    () => records.filter((record) => compareIds.includes(record.id)),
    [compareIds, records],
  );

  return {
    records,
    savedRecords,
    compareIds,
    compareRecords,
    preferences,
    hydrated,
    addRecord,
    toggleSaved,
    renameRecord,
    removeRecord,
    toggleCompare,
    clearCompare,
    setPreferences,
  };
}
