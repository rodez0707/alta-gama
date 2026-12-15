/** Port for observing scroll-reveal elements when native CSS timelines are unsupported. */
export interface ScrollRevealObserver {
  observe(selector?: string): () => void;
}
