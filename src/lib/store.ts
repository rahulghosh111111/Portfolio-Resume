import { useSyncExternalStore } from "react";

/** A value kept in localStorage that React components can follow. */
export function createStore<T>(key: string, fallback: T, parse: (saved: unknown) => T) {
  const listeners = new Set<() => void>();
  let value: T | undefined;

  const get = () => {
    if (value !== undefined) return value;
    try {
      const saved = localStorage.getItem(key);
      value = saved === null ? fallback : parse(JSON.parse(saved));
    } catch {
      value = fallback;
    }
    return value;
  };
  const set = (next: T) => {
    value = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Private browsing can refuse storage; the choice then lasts for this visit only.
    }
    listeners.forEach((notify) => notify());
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  const useValue = () => useSyncExternalStore(subscribe, get, () => fallback);
  return { get, set, useValue };
}
