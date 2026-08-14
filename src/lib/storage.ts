"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

/**
 * Client-side persistence for the retention features: favourites, saved
 * searches and recently viewed. In production these belong to a user account;
 * the interface below is deliberately the same shape either way.
 *
 * Implemented as a tiny external store rather than context so that the header
 * badge, the card hearts and the favourites page all stay in sync without a
 * provider wrapping the tree.
 */

interface Store<T> {
  get: () => T;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
  serverSnapshot: () => T;
}

function createStore<T>(key: string, initial: T): Store<T> {
  let value = initial;
  let hydrated = false;
  const listeners = new Set<() => void>();

  const notify = () => listeners.forEach((listener) => listener());

  const hydrate = () => {
    if (hydrated || typeof window === "undefined") return;
    hydrated = true;
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        value = JSON.parse(raw) as T;
        // Defer so hydration renders with the server value first and React
        // never sees a mismatch.
        queueMicrotask(notify);
      }
    } catch {
      // Corrupted or unavailable storage is not worth breaking the page over.
    }
  };

  return {
    get: () => value,
    serverSnapshot: () => initial,
    set: (next) => {
      value = typeof next === "function" ? (next as (c: T) => T)(value) : next;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* storage full or blocked — keep the in-memory value */
      }
      notify();
    },
    subscribe: (listener) => {
      hydrate();
      listeners.add(listener);

      // Keep multiple tabs consistent.
      const onStorage = (event: StorageEvent) => {
        if (event.key !== key || event.newValue === null) return;
        try {
          value = JSON.parse(event.newValue) as T;
          notify();
        } catch {
          /* ignore */
        }
      };
      window.addEventListener("storage", onStorage);

      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
  };
}

function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.serverSnapshot);
}

/* -------------------------------------------------------------- favourites */

const favouritesStore = createStore<string[]>("cb.favourites", []);

export function useFavourites() {
  const ids = useStore(favouritesStore);

  const toggle = useCallback((id: string) => {
    favouritesStore.set((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [id, ...current],
    );
  }, []);

  const remove = useCallback((id: string) => {
    favouritesStore.set((current) => current.filter((x) => x !== id));
  }, []);

  return { ids, toggle, remove, has: (id: string) => ids.includes(id), count: ids.length };
}

/* ----------------------------------------------------------- saved searches */

export interface SavedSearch {
  id: string;
  name: string;
  /** Serialized query string, e.g. "kategori=gravelcykler&maxpris=20000". */
  query: string;
  createdAt: number;
  /** Result count at the time it was saved, so "nyt siden sidst" is meaningful. */
  countAtSave: number;
}

const savedSearchStore = createStore<SavedSearch[]>("cb.searches", []);

export function useSavedSearches() {
  const searches = useStore(savedSearchStore);

  const save = useCallback((search: Omit<SavedSearch, "id" | "createdAt">) => {
    const entry: SavedSearch = {
      ...search,
      id: `s-${Date.now().toString(36)}`,
      createdAt: Date.now(),
    };
    savedSearchStore.set((current) => [entry, ...current.filter((s) => s.query !== search.query)]);
    return entry;
  }, []);

  const remove = useCallback((id: string) => {
    savedSearchStore.set((current) => current.filter((s) => s.id !== id));
  }, []);

  return {
    searches,
    save,
    remove,
    isSaved: (query: string) => searches.some((s) => s.query === query),
    count: searches.length,
  };
}

/* -------------------------------------------------------- recently viewed */

const RECENT_LIMIT = 12;
const recentStore = createStore<string[]>("cb.recent", []);

export function useRecentlyViewed() {
  return useStore(recentStore);
}

/** Records a listing view. Safe to call on every render of a detail page. */
export function useTrackView(id: string | undefined) {
  useEffect(() => {
    if (!id) return;
    recentStore.set((current) =>
      [id, ...current.filter((x) => x !== id)].slice(0, RECENT_LIMIT),
    );
  }, [id]);
}

/* ------------------------------------------------------------ home postcode */

const postcodeStore = createStore<string>("cb.postcode", "");

export function usePostcode() {
  const postcode = useStore(postcodeStore);
  return { postcode, setPostcode: (value: string) => postcodeStore.set(value) };
}
