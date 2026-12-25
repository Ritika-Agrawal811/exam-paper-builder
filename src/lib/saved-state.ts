import { useEffect, useState, useSyncExternalStore } from "react";

// Keys that could not be written, for example because browser storage is full.
const failedKeys = new Set<string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function read<T>(key: string): T | null {
  try {
    const saved = window.localStorage.getItem(key);
    return saved === null ? null : (JSON.parse(saved) as T);
  } catch {
    return null;
  }
}

function write(key: string, value: unknown, isDefault: boolean) {
  try {
    if (isDefault) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
    failedKeys.delete(key);
  } catch {
    failedKeys.add(key);
  }
  listeners.forEach((listener) => listener());
}

/**
 * State that is kept in localStorage, so it survives a refresh.
 * Only use it in components that render in the browser alone.
 */
export function useSavedState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read<T>(key) ?? fallback);

  useEffect(() => {
    write(key, value, value === fallback);
  }, [key, value, fallback]);

  return [value, setValue] as const;
}

/** True while the latest changes could not be saved. */
export const useSaveFailed = () =>
  useSyncExternalStore(
    subscribe,
    () => failedKeys.size > 0,
    () => false,
  );

/** False on the server and during hydration, true afterwards. */
export const useIsBrowser = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
