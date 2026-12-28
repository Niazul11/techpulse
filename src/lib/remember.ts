// Two short lists of product IDs kept in the browser: products to compare and products seen lately.
import { useEffect, useState } from 'react';

export const MAX_COMPARE = 3;
const MAX_RECENT = 7;

function read(key: string): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(list) ? list.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function useSavedList(key: string) {
  const [ids, setIds] = useState(() => read(key));
  useEffect(() => localStorage.setItem(key, JSON.stringify(ids)), [key, ids]);
  return [ids, setIds] as const;
}

export const useCompareList = () => useSavedList('techpulse-compare');

export function useRecentlyViewed(openId?: string) {
  const [ids, setIds] = useSavedList('techpulse-recent');
  useEffect(() => {
    if (openId) setIds((list) => [openId, ...list.filter((id) => id !== openId)].slice(0, MAX_RECENT));
  }, [openId]);
  return ids.filter((id) => id !== openId);
}
