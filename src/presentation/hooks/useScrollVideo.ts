import { type RefObject, useEffect, useRef, useState } from 'react';

interface ScrollVideoState {
  isTextVisible: boolean;
  reducedMotion: boolean;
}

const LERP_FACTOR = 0.08;
const SETTLE_EPSILON = 0.0005;
const TIME_EPSILON = 0.016;
const REVEAL_THRESHOLD = 0.78;

/**
 * Smoothly scrubs a video element's currentTime using damped linear interpolation
 * (lerp) synced to scroll progress, and signals when the end-of-section reveal
 * threshold is reached, respecting `prefers-reduced-motion`.
 */
export function useScrollVideo(
  containerRef: RefObject<HTMLElement | null>,
  videoRef: RefObject<HTMLVideoElement | null>,
): ScrollVideoState {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isTextVisible, setIsTextVisible] = useState(false);
  const textVisibleRef = useRef(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();

    mediaQuery.addEventListener('change', syncPreference);
    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;

    let frameId = 0;
    let targetProgress = 0;
    let currentProgress = 0;

    const computeTargetProgress = () => {
      const container = containerRef.current;
      if (!container) return 0;

      const rect = container.getBoundingClientRect();
      const scrollableDistance = Math.max(container.offsetHeight - window.innerHeight, 1);
      return Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
    };

    const syncRevealState = (progress: number) => {
      const shouldShow = progress >= REVEAL_THRESHOLD;
      if (shouldShow !== textVisibleRef.current) {
        textVisibleRef.current = shouldShow;
        setIsTextVisible(shouldShow);
      }
    };

    const tick = () => {
      frameId = 0;
      const diff = targetProgress - currentProgress;

      if (Math.abs(diff) > SETTLE_EPSILON) {
        currentProgress += diff * LERP_FACTOR;
        frameId = window.requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
      }

      syncRevealState(currentProgress);

      const video = videoRef.current;
      if (video && !video.seeking && Number.isFinite(video.duration) && video.duration > 0) {
        const nextTime = currentProgress * video.duration;
        if (Math.abs(video.currentTime - nextTime) >= TIME_EPSILON) {
          video.currentTime = nextTime;
        }
      }
    };

    const startLoop = () => {
      targetProgress = computeTargetProgress();
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    syncRevealState(currentProgress);

    window.addEventListener('scroll', startLoop, { passive: true });
    window.addEventListener('resize', startLoop, { passive: true });

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', startLoop);
      window.removeEventListener('resize', startLoop);
    };
  }, [containerRef, videoRef, reducedMotion]);

  return { isTextVisible, reducedMotion };
}
