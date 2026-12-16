import { type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import {
  type CanvasLayerInstruction,
  computeTimelineSnapshot,
} from '../../application/scrollytellingTimeline';
import type { FrameVariant, ResolvedScrollytellingStage } from '../../domain/scrollytelling';
import { ProgressiveFrameLoader } from '../../infrastructure/progressiveFrameLoader';

interface CanvasScrollTrackState {
  activeStageIndex: number;
  isNarrativeVisible: boolean;
  reducedMotion: boolean;
  initialLoadRatio: number;
  isInitialReady: boolean;
}

const DESKTOP_LERP_FACTOR = 0.11;
const MOBILE_LERP_FACTOR = 0.085;
const SETTLE_EPSILON = 0.00025;
const SUBFRAME_BLEND_THRESHOLD = 0.04;
const MAX_DPR = 2;

/** Draws an HTMLImageElement onto a 2D Canvas using centered `object-cover` cropping. */
function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
): void {
  const imgW = img.naturalWidth || img.width;
  const imgH = img.naturalHeight || img.height;
  if (imgW <= 0 || imgH <= 0 || canvasWidth <= 0 || canvasHeight <= 0) return;

  const scale = Math.max(canvasWidth / imgW, canvasHeight / imgH);
  const drawW = imgW * scale;
  const drawH = imgH * scale;
  const offsetX = (canvasWidth - drawW) * 0.5;
  const offsetY = (canvasHeight - drawH) * 0.5;

  ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
}

/**
 * High-refresh-rate (60/120fps) Canvas scrollytelling controller:
 * pairs ProgressiveFrameLoader with weighted timeline math, true cinema cross-dissolves,
 * optical sub-frame blending, and stable mobile viewport measurement.
 */
export function useCanvasScrollTrack(
  containerRef: RefObject<HTMLElement | null>,
  viewportRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  stages: readonly ResolvedScrollytellingStage[],
): CanvasScrollTrackState {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobileView, setIsMobileView] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(max-width: 767px), (pointer: coarse)').matches
      : false,
  );
  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [isNarrativeVisible, setIsNarrativeVisible] = useState(false);
  const [initialLoadRatio, setInitialLoadRatio] = useState(0);
  const [isInitialReady, setIsInitialReady] = useState(false);

  const activeStageRef = useRef(0);
  const narrativeVisibleRef = useRef(false);
  const currentProgressRef = useRef(0);

  const sequences = useMemo(
    () => stages.flatMap((item) => (item.sequence ? [item.sequence] : [])),
    [stages],
  );
  const frameCounts = useMemo(() => stages.map((item) => item.stage.frameCount), [stages]);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileQuery = window.matchMedia('(max-width: 767px), (pointer: coarse)');

    const syncPreferences = () => {
      setReducedMotion(motionQuery.matches);
      setIsMobileView(mobileQuery.matches);
    };

    syncPreferences();
    motionQuery.addEventListener('change', syncPreferences);
    mobileQuery.addEventListener('change', syncPreferences);

    return () => {
      motionQuery.removeEventListener('change', syncPreferences);
      mobileQuery.removeEventListener('change', syncPreferences);
    };
  }, []);

  useEffect(() => {
    if (sequences.length === 0) return;

    const variant: FrameVariant = isMobileView ? 'mobile' : 'desktop';
    let frameId = 0;
    let targetProgress = 0;

    const syncCanvasResolution = (): { width: number; height: number } | null => {
      const canvas = canvasRef.current;
      const viewport = viewportRef.current;
      if (!canvas || !viewport) return null;

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
      const cssWidth = viewport.clientWidth || window.innerWidth;
      const cssHeight = viewport.clientHeight || window.innerHeight;
      const targetWidth = Math.max(Math.round(cssWidth * dpr), 1);
      const targetHeight = Math.max(Math.round(cssHeight * dpr), 1);

      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      return { width: targetWidth, height: targetHeight };
    };

    const computeTargetProgress = (): number => {
      const container = containerRef.current;
      const viewport = viewportRef.current;
      if (!container) return 0;

      const rect = container.getBoundingClientRect();
      // Use sticky viewport's stable CSS height (100svh) so mobile URL-bar collapse never causes jumps
      const viewportHeight = viewport?.clientHeight || window.innerHeight;
      const scrollableDistance = Math.max(container.offsetHeight - viewportHeight, 1);
      return Math.min(Math.max(-rect.top / scrollableDistance, 0), 1);
    };

    const drawLayer = (
      ctx: CanvasRenderingContext2D,
      loader: ProgressiveFrameLoader,
      layer: CanvasLayerInstruction,
      width: number,
      height: number,
    ) => {
      const primary = loader.getFrame(layer.stageIndex, layer.frameIndex);
      if (!primary) return;

      ctx.globalAlpha = layer.alpha;
      drawImageCover(ctx, primary.image, width, height);

      // Subtle sub-frame optical blend when both adjacent exact frames are ready
      if (
        !reducedMotion &&
        primary.isExact &&
        layer.nextFrameIndex !== layer.frameIndex &&
        layer.subFrameAlpha >= SUBFRAME_BLEND_THRESHOLD
      ) {
        const next = loader.getFrame(layer.stageIndex, layer.nextFrameIndex);
        if (next?.isExact) {
          ctx.globalAlpha = layer.alpha * layer.subFrameAlpha;
          drawImageCover(ctx, next.image, width, height);
        }
      }
    };

    let loaderRef: ProgressiveFrameLoader | null = null;

    const renderProgress = (progress: number) => {
      if (!loaderRef) return;
      const snapshot = computeTimelineSnapshot(progress, frameCounts);

      if (snapshot.activeStageIndex !== activeStageRef.current) {
        activeStageRef.current = snapshot.activeStageIndex;
        setActiveStageIndex(snapshot.activeStageIndex);
        loaderRef.prioritizeStage(snapshot.activeStageIndex);
      }

      if (snapshot.isNarrativeVisible !== narrativeVisibleRef.current) {
        narrativeVisibleRef.current = snapshot.isNarrativeVisible;
        setIsNarrativeVisible(snapshot.isNarrativeVisible);
      }

      const canvas = canvasRef.current;
      const dims = syncCanvasResolution();
      if (!canvas || !dims) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      if (reducedMotion) {
        const currentLayer =
          snapshot.canvasLayers.find((l) => l.stageIndex === snapshot.activeStageIndex) ??
          snapshot.canvasLayers[0];
        if (currentLayer) {
          drawLayer(
            ctx,
            loaderRef,
            { ...currentLayer, frameIndex: 0, nextFrameIndex: 0, subFrameAlpha: 0, alpha: 1 },
            dims.width,
            dims.height,
          );
        }
        ctx.globalAlpha = 1;
        return;
      }

      for (const layer of snapshot.canvasLayers) {
        drawLayer(ctx, loaderRef, layer, dims.width, dims.height);
      }
      ctx.globalAlpha = 1;
    };

    const loader = new ProgressiveFrameLoader({
      sequences,
      variant,
      onInitialProgress: (ratio, ready) => {
        setInitialLoadRatio(ratio);
        if (ready) setIsInitialReady(true);
      },
      onFrameAvailable: (stageIndex) => {
        // Repaint immediately whenever a frame for the currently visible stage arrives
        if (Math.abs(stageIndex - activeStageRef.current) <= 1 && frameId === 0) {
          renderProgress(currentProgressRef.current);
        }
      },
    });
    loaderRef = loader;
    loader.start();

    const lerpFactor = isMobileView ? MOBILE_LERP_FACTOR : DESKTOP_LERP_FACTOR;

    const tick = () => {
      frameId = 0;
      if (reducedMotion) {
        currentProgressRef.current = targetProgress;
        renderProgress(targetProgress);
        return;
      }

      const diff = targetProgress - currentProgressRef.current;
      if (Math.abs(diff) > SETTLE_EPSILON) {
        currentProgressRef.current += diff * lerpFactor;
        frameId = window.requestAnimationFrame(tick);
      } else {
        currentProgressRef.current = targetProgress;
      }

      renderProgress(currentProgressRef.current);
    };

    const handleScrollOrResize = () => {
      targetProgress = computeTargetProgress();
      if (frameId === 0) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    targetProgress = computeTargetProgress();
    currentProgressRef.current = targetProgress;
    renderProgress(targetProgress);

    window.addEventListener('scroll', handleScrollOrResize, { passive: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });

    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener('scroll', handleScrollOrResize);
      window.removeEventListener('resize', handleScrollOrResize);
      loader.dispose();
    };
  }, [canvasRef, containerRef, viewportRef, sequences, frameCounts, isMobileView, reducedMotion]);

  return {
    activeStageIndex,
    isNarrativeVisible,
    reducedMotion,
    initialLoadRatio,
    isInitialReady,
  };
}
