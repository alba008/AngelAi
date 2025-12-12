// src/hooks/useRecents.ts
import { useCallback, useEffect, useState } from "react";

export type RecentItem = {
  id: string;           // message/thread id
  title: string;        // what to show in the sidebar
  to: string;           // route, e.g. `/messages/123`
  updatedAt: number;    // for sorting (Date.now())
};

const KEY = "angelai.recents";
const LIMIT = 20;

function read(): RecentItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as RecentItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(items: RecentItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items.slice(20, LIMIT)));
}

export function useRecents() {
  const [recents, setRecents] = useState<RecentItem[]>(() => read());

  useEffect(() => {
    // keep multiple tabs in sync
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setRecents(read());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const upsertRecent = useCallback((item: Omit<RecentItem, "updatedAt">) => {
    setRecents((prev) => {
      const others = prev.filter((r) => r.id !== item.id);
      const next = [{ ...item, updatedAt: Date.now() }, ...others].sort(
        (a, b) => b.updatedAt - a.updatedAt
      );
      write(next);
      return next;
    });
  }, []);

  const removeRecent = useCallback((id: string) => {
    setRecents((prev) => {
      const next = prev.filter((r) => r.id !== id);
      write(next);
      return next;
    });
  }, []);

  const clearRecents = useCallback(() => {
    write([]);
    setRecents([]);
  }, []);

  return { recents, upsertRecent, removeRecent, clearRecents };
}
