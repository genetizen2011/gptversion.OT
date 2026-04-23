"use client";

import { useCallback, useSyncExternalStore } from "react";

export function usePersistentState<T>(key: string, initialValue: T) {
  const getSnapshot = useCallback(() => {
    if (typeof window === "undefined") {
      return initialValue;
    }

    try {
      const stored = window.localStorage.getItem(key);
      if (stored !== null) {
        return JSON.parse(stored) as T;
      }
    } catch (error) {
      console.error(`Failed to hydrate local storage key "${key}"`, error);
    }

    return initialValue;
  }, [initialValue, key]);

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      if (typeof window === "undefined") {
        return () => {};
      }

      const handleStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== key) {
          return;
        }
        onStoreChange();
      };

      const handleCustom = (event: Event) => {
        const customEvent = event as CustomEvent<{ key: string }>;
        if (customEvent.detail?.key !== key) {
          return;
        }
        onStoreChange();
      };

      window.addEventListener("storage", handleStorage);
      window.addEventListener("codex-storage", handleCustom as EventListener);

      return () => {
        window.removeEventListener("storage", handleStorage);
        window.removeEventListener("codex-storage", handleCustom as EventListener);
      };
    },
    [key],
  );

  const value = useSyncExternalStore(subscribe, getSnapshot, () => initialValue);

  const setValue = useCallback(
    (nextValue: T | ((current: T) => T)) => {
      if (typeof window === "undefined") {
        return;
      }

      const resolvedValue =
        typeof nextValue === "function"
          ? (nextValue as (current: T) => T)(getSnapshot())
          : nextValue;

      window.localStorage.setItem(key, JSON.stringify(resolvedValue));
      window.dispatchEvent(new CustomEvent("codex-storage", { detail: { key } }));
    },
    [getSnapshot, key],
  );

  return {
    value,
    setValue,
    hydrated: typeof window !== "undefined",
  };
}
