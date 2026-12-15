import { useEffect } from 'react';
import { FallbackScrollObserver } from '../../infrastructure/scrollObserver';

/** Activates the cross-browser scroll-reveal fallback when native CSS timelines are unavailable. */
export function useScrollObserver(selector = '.scroll-reveal'): void {
  useEffect(() => {
    const observer = new FallbackScrollObserver();
    return observer.observe(selector);
  }, [selector]);
}
