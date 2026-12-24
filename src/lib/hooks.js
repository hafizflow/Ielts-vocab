import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useMedia(query) {
  const subscribe = useCallback((fn) => {
    const m = window.matchMedia(query);
    m.addEventListener('change', fn);
    return () => m.removeEventListener('change', fn);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}

const onHash = (fn) => { window.addEventListener('hashchange', fn); return () => window.removeEventListener('hashchange', fn); };
export const useHash = () => useSyncExternalStore(onHash, () => window.location.hash.slice(1));

/* Page-wide shortcuts. Ignores browser combinations such as Ctrl+1. */
export function useKeydown(handler) {
  const latest = useRef(handler);
  useEffect(() => { latest.current = handler; });
  useEffect(() => {
    const fn = (e) => { if (!e.metaKey && !e.ctrlKey && !e.altKey) latest.current(e); };
    document.addEventListener('keydown', fn);
    return () => document.removeEventListener('keydown', fn);
  }, []);
}

/* Brings the study area into view if its top is hidden or its bottom is cut off. */
export function scrollToMain() {
  const m = document.getElementById('main');
  if (!m) return;
  const r = m.getBoundingClientRect();
  const navh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--navh')) || 0;
  if (r.top < 0 || r.bottom > window.innerHeight - navh) m.scrollIntoView({ block: 'start', behavior: 'instant' });
}
