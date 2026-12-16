/** Calculated frame state for a single stage within a unified scroll track. */
export interface StageFrameState {
  readonly localProgress: number;
  readonly opacity: number;
  readonly frameIndex: number;
  readonly nextFrameIndex: number;
  readonly subFrameAlpha: number;
}

/** Composite layer instruction for true cinema cross-dissolve on Canvas. */
export interface CanvasLayerInstruction {
  readonly stageIndex: number;
  readonly frameIndex: number;
  readonly nextFrameIndex: number;
  readonly subFrameAlpha: number;
  readonly alpha: number;
}

/** Calculated overall timeline state for a given global scroll progress [0, 1]. */
export interface TimelineSnapshot {
  readonly activeStageIndex: number;
  readonly isNarrativeVisible: boolean;
  readonly stageFrames: readonly StageFrameState[];
  readonly canvasLayers: readonly CanvasLayerInstruction[];
}

const MAX_CROSSFADE_HALF_WINDOW = 0.022;
const SEGMENT_CROSSFADE_RATIO = 0.09;
const STAGE_REVEAL_START = 0.72;

function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

function smoothstep(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

/**
 * Pure timeline calculator mapping global scroll progress [0, 1] across N stages,
 * weighted proportionally by each stage's real frame count for uniform visual speed.
 */
export function computeTimelineSnapshot(
  globalProgress: number,
  stageFrameCounts: number | readonly number[],
): TimelineSnapshot {
  const counts: readonly number[] =
    typeof stageFrameCounts === 'number'
      ? Array.from({ length: stageFrameCounts }, () => 120)
      : stageFrameCounts;

  const stageCount = counts.length;
  if (stageCount <= 0) {
    return {
      activeStageIndex: 0,
      isNarrativeVisible: false,
      stageFrames: [],
      canvasLayers: [],
    };
  }

  const p = clamp01(globalProgress);
  const totalFrames = counts.reduce((sum, n) => sum + Math.max(n, 1), 0);

  // Build weighted [start, end] ranges for each stage
  const ranges: { start: number; end: number; size: number; frameCount: number }[] = [];
  let cursor = 0;
  for (let i = 0; i < stageCount; i++) {
    const fc = Math.max(counts[i] ?? 1, 1);
    const size = fc / totalFrames;
    const start = cursor;
    const end = i === stageCount - 1 ? 1 : cursor + size;
    ranges.push({ start, end, size, frameCount: fc });
    cursor = end;
  }

  let activeStageIndex = stageCount - 1;
  for (let i = 0; i < stageCount; i++) {
    if (p <= ranges[i].end || i === stageCount - 1) {
      activeStageIndex = i;
      break;
    }
  }

  const stageFrames: StageFrameState[] = ranges.map((range, index) => {
    const localProgress = clamp01((p - range.start) / Math.max(range.size, 1e-6));
    const exactFrame = localProgress * Math.max(range.frameCount - 1, 0);
    const frameIndex = Math.min(Math.floor(exactFrame), range.frameCount - 1);
    const nextFrameIndex = Math.min(frameIndex + 1, range.frameCount - 1);
    const subFrameAlpha = exactFrame - frameIndex;

    const halfWindow = Math.min(MAX_CROSSFADE_HALF_WINDOW, range.size * SEGMENT_CROSSFADE_RATIO);
    let opacity = p >= range.start && p <= range.end ? 1 : 0;

    if (index < stageCount - 1 && p >= range.end - halfWindow && p <= range.end + halfWindow) {
      const t = (p - (range.end - halfWindow)) / (halfWindow * 2);
      opacity = 1 - smoothstep(t);
    }

    if (index > 0 && p >= range.start - halfWindow && p <= range.start + halfWindow) {
      const t = (p - (range.start - halfWindow)) / (halfWindow * 2);
      opacity = smoothstep(t);
    }

    return {
      localProgress,
      opacity,
      frameIndex,
      nextFrameIndex,
      subFrameAlpha,
    };
  });

  // Build true cinema cross-dissolve layers for Canvas (opaque base + smooth incoming overlay)
  const canvasLayers: CanvasLayerInstruction[] = [];
  const visibleIndices = stageFrames
    .map((f, idx) => ({ f, idx }))
    .filter((item) => item.f.opacity > 0.002);

  if (visibleIndices.length === 1) {
    const { f, idx } = visibleIndices[0];
    canvasLayers.push({
      stageIndex: idx,
      frameIndex: f.frameIndex,
      nextFrameIndex: f.nextFrameIndex,
      subFrameAlpha: f.subFrameAlpha,
      alpha: 1,
    });
  } else if (visibleIndices.length >= 2) {
    const base = visibleIndices[0];
    const overlay = visibleIndices[1];
    canvasLayers.push({
      stageIndex: base.idx,
      frameIndex: base.f.frameIndex,
      nextFrameIndex: base.f.nextFrameIndex,
      subFrameAlpha: base.f.subFrameAlpha,
      alpha: 1,
    });
    canvasLayers.push({
      stageIndex: overlay.idx,
      frameIndex: overlay.f.frameIndex,
      nextFrameIndex: overlay.f.nextFrameIndex,
      subFrameAlpha: overlay.f.subFrameAlpha,
      alpha: overlay.f.opacity,
    });
  }

  const activeLocalProgress = stageFrames[activeStageIndex]?.localProgress ?? 0;
  const isNarrativeVisible = activeLocalProgress >= STAGE_REVEAL_START;

  return {
    activeStageIndex,
    isNarrativeVisible,
    stageFrames,
    canvasLayers,
  };
}
