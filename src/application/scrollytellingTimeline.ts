/** Calculated frame state for a single stage within a unified scroll track. */
export interface StageFrameState {
  readonly localProgress: number;
  readonly opacity: number;
}

/** Calculated overall timeline state for a given global scroll progress [0, 1]. */
export interface TimelineSnapshot {
  readonly activeStageIndex: number;
  readonly isNarrativeVisible: boolean;
  readonly stageFrames: readonly StageFrameState[];
}

const MAX_CROSSFADE_HALF_WINDOW = 0.035;
const SEGMENT_CROSSFADE_RATIO = 0.12;
const STAGE_REVEAL_START = 0.72;

function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

/**
 * Pure timeline calculator mapping global scroll progress [0, 1] across N stages
 * with a dynamic, proportional crossfade at each splice boundary.
 */
export function computeTimelineSnapshot(
  globalProgress: number,
  stageCount: number,
): TimelineSnapshot {
  if (stageCount <= 0) {
    return { activeStageIndex: 0, isNarrativeVisible: false, stageFrames: [] };
  }

  const p = clamp01(globalProgress);
  const segmentSize = 1 / stageCount;
  const crossfadeHalfWindow = Math.min(
    MAX_CROSSFADE_HALF_WINDOW,
    segmentSize * SEGMENT_CROSSFADE_RATIO,
  );
  const activeStageIndex = Math.min(Math.floor(p * stageCount), stageCount - 1);

  const stageFrames: StageFrameState[] = Array.from({ length: stageCount }, (_, index) => {
    const start = index * segmentSize;
    const end = (index + 1) * segmentSize;
    const localProgress = clamp01((p - start) / segmentSize);

    let opacity = p >= start && p <= end ? 1 : 0;

    // Crossfade out at the end of a stage (except the final stage)
    if (
      index < stageCount - 1 &&
      p >= end - crossfadeHalfWindow &&
      p <= end + crossfadeHalfWindow
    ) {
      const t = (p - (end - crossfadeHalfWindow)) / (crossfadeHalfWindow * 2);
      opacity = clamp01(1 - t);
    }

    // Crossfade in at the start of a stage (except the first stage)
    if (
      index > 0 &&
      p >= start - crossfadeHalfWindow &&
      p <= start + crossfadeHalfWindow
    ) {
      const t = (p - (start - crossfadeHalfWindow)) / (crossfadeHalfWindow * 2);
      opacity = clamp01(t);
    }

    return { localProgress, opacity };
  });

  const activeLocalProgress = stageFrames[activeStageIndex]?.localProgress ?? 0;
  const isNarrativeVisible = activeLocalProgress >= STAGE_REVEAL_START;

  return {
    activeStageIndex,
    isNarrativeVisible,
    stageFrames,
  };
}
