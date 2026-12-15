import type { ScrollRevealObserver } from '../domain/scroll';

/**
 * Lightweight IntersectionObserver fallback for browsers without
 * CSS Scroll-Driven Animations (`animation-timeline: view()`).
 */
export class FallbackScrollObserver implements ScrollRevealObserver {
  observe(selector = '.scroll-reveal'): () => void {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' && CSS.supports('animation-timeline: view()');

    if (prefersReducedMotion || supportsScrollTimeline) {
      return () => {};
    }

    const elements = Array.from(document.querySelectorAll<HTMLElement>(selector));
    if (elements.length === 0) {
      return () => {};
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12 },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }
}
