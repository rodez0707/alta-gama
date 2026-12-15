import { type RefObject, useCallback, useEffect, useRef, useState } from 'react';
import { computeTimelineSnapshot } from '../../application/scrollytellingTimeline';

interface UnifiedScrollTrackState {
  activeStageIndex: number;
  isNarrativeVisible: boolean;
  reducedMotion: boolean;
  registerVideo: (index: number) => (element: HTMLVideoElement | null) => void;
}

const LERP_FACTOR = 0.08;
const SETTLE_EPSILON = 0.0005;
const TIME_EPSILON = 0.016;

/**
 * Drives N layered `<video>` elements inside a single sticky viewport using
 * damped scroll interpolation and pure timeline math from `application/`.
 */
export function useUnifiedScrollTrack(
  containerRef: RefObject<HTMLElement | null>,
  stageCount: number,
): UnifiedScrollTrackState {
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [isNarrativeVisible, setIsNarrativeVisible] = useState(false);

  const activeStageRef = useRef(0);
  const narrativeVisibleRef = useRef(false);

  const registerVideo = useCallback(
    (index: number) => (element: HTMLVideoElement | null) => {
      videoRefs.current[index] = element;
    },
    [],
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => setReducedMotion(mediaQuery.matches);
    syncPreference();

    mediaQuery.addEventListener('change', syncPreference);
    return () => mediaQuery.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    if (reducedMotion || stageCount <= 0) return;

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

    const applySnapshot = (progress: number) => {
      const snapshot = computeTimelineSnapshot(progress, stageCount);

      if (snapshot.activeStageIndex !== activeStageRef.current) {
        activeStageRef.current = snapshot.activeStageIndex;
        setActiveStageIndex(snapshot.activeStageIndex);
      }

      if (snapshot.isNarrativeVisible !== narrativeVisibleRef.current) {
        narrativeVisibleRef.current = snapshot.isNarrativeVisible;
        setIsNarrativeVisible(snapshot.isNarrativeVisible);
      }

      snapshot.stageFrames.forEach((frame, index) => {
        const video = videoRefs.current[index];
        if (!video) return;

        video.style.opacity = String(frame.opacity);

        if (!video.seeking && Number.isFinite(video.duration) && video.duration > 0) {
          const nextTime = frame.localProgress * video.duration;
          if (Math.abs(video.currentTime - nextTime) >= TIME_EPSILON) {
            video.currentTime = nextTime;
          }
        }
      });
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

      applySnapshot(currentProgress);
    };

    const startLoop = () => {
      targetProgress = computeTargetProgress();
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    targetProgress = computeTargetProgress();
    currentProgress = targetProgress;
    applySnapshot(currentProgress);

    window.addEventListener('scroll', startLoop, { passive: true });
    window.addEventListener('resize', startLoop, { passive: true });

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', startLoop);
      window.removeEventListener('resize', startLoop);
    };
  }, [containerRef, stageCount, reducedMotion]);

  return {
    activeStageIndex,
    isNarrativeVisible,
    reducedMotion,
    registerVideo,
  };
}
