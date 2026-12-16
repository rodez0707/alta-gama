import type { FrameVariant, StageFrameSequence } from '../domain/scrollytelling';

interface FrameTask {
  readonly stageIndex: number;
  readonly frameIndex: number;
}

export interface ResolvedCanvasFrame {
  readonly image: HTMLImageElement;
  readonly isExact: boolean;
}

interface ProgressiveFrameLoaderOptions {
  readonly sequences: readonly StageFrameSequence[];
  readonly variant: FrameVariant;
  readonly maxConcurrency?: number;
  readonly onFrameAvailable?: (stageIndex: number, frameIndex: number) => void;
  readonly onInitialProgress?: (ratio: number, isReady: boolean) => void;
}

const DEFAULT_CONCURRENCY = 6;
const SKELETON_STRIDE = 4;

/**
 * Builds a binary-subdivided index order (stride 4 -> stride 2 -> stride 1)
 * so temporal coverage becomes playable immediately and refines uniformly.
 */
function buildSubdividedIndices(frameCount: number): {
  skeleton: number[];
  refinement: number[];
} {
  const seen = new Set<number>();
  const skeleton: number[] = [];
  const refinement: number[] = [];

  for (let i = 0; i < frameCount; i += SKELETON_STRIDE) {
    seen.add(i);
    skeleton.push(i);
  }
  if (frameCount > 0 && !seen.has(frameCount - 1)) {
    seen.add(frameCount - 1);
    skeleton.push(frameCount - 1);
  }

  for (const stride of [2, 1]) {
    for (let i = 0; i < frameCount; i += stride) {
      if (!seen.has(i)) {
        seen.add(i);
        refinement.push(i);
      }
    }
  }

  return { skeleton, refinement };
}

/**
 * Priority-driven, pre-decoding WebP frame loader for 60/120fps Canvas scrubbing.
 * Loads frame 0 first (<100ms first paint), then Stage 1 skeleton, then full refinement
 * and background prefetching across subsequent stages.
 */
export class ProgressiveFrameLoader {
  private readonly sequences: readonly StageFrameSequence[];
  private readonly variant: FrameVariant;
  private readonly maxConcurrency: number;
  private readonly onFrameAvailable?: (stageIndex: number, frameIndex: number) => void;
  private readonly onInitialProgress?: (ratio: number, isReady: boolean) => void;

  private readonly frames: (HTMLImageElement | undefined)[][];
  private readonly requested: Set<string> = new Set();
  private queue: FrameTask[] = [];
  private activeWorkers = 0;
  private disposed = false;

  private initialTargetCount = 1;
  private initialLoadedCount = 0;
  private initialSkeletonKeys: Set<string> = new Set();

  constructor(options: ProgressiveFrameLoaderOptions) {
    this.sequences = options.sequences;
    this.variant = options.variant;
    this.maxConcurrency = options.maxConcurrency ?? DEFAULT_CONCURRENCY;
    this.onFrameAvailable = options.onFrameAvailable;
    this.onInitialProgress = options.onInitialProgress;

    this.frames = this.sequences.map((seq) => new Array<HTMLImageElement | undefined>(seq.frameCount));
    this.buildInitialQueue();
  }

  start(): void {
    this.pump();
  }

  dispose(): void {
    this.disposed = true;
    this.queue = [];
  }

  /** Boosts unloaded frames of the currently viewed stage to the front of the queue. */
  prioritizeStage(stageIndex: number): void {
    if (this.disposed || stageIndex < 0 || stageIndex >= this.sequences.length) return;

    const boosted: FrameTask[] = [];
    const rest: FrameTask[] = [];
    for (const task of this.queue) {
      if (task.stageIndex === stageIndex) {
        boosted.push(task);
      } else {
        rest.push(task);
      }
    }
    if (boosted.length > 0) {
      this.queue = [...boosted, ...rest];
    }
  }

  /**
   * Retrieves a pre-decoded frame for immediate Canvas drawing (<0.5ms),
   * falling back to the nearest already-decoded frame in that stage if still in flight.
   */
  getFrame(stageIndex: number, frameIndex: number): ResolvedCanvasFrame | undefined {
    const stageFrames = this.frames[stageIndex];
    if (!stageFrames || stageFrames.length === 0) return undefined;

    const clamped = Math.min(Math.max(frameIndex, 0), stageFrames.length - 1);
    const exact = stageFrames[clamped];
    if (exact) {
      return { image: exact, isExact: true };
    }

    const maxRadius = stageFrames.length;
    for (let offset = 1; offset < maxRadius; offset++) {
      const prev = clamped - offset;
      if (prev >= 0 && stageFrames[prev]) {
        return { image: stageFrames[prev]!, isExact: false };
      }
      const next = clamped + offset;
      if (next < stageFrames.length && stageFrames[next]) {
        return { image: stageFrames[next]!, isExact: false };
      }
    }

    // Fallback to any loaded frame from an earlier stage during cross-stage fast jumps
    for (let s = stageIndex - 1; s >= 0; s--) {
      const earlier = this.frames[s];
      if (!earlier) continue;
      for (let i = earlier.length - 1; i >= 0; i--) {
        if (earlier[i]) return { image: earlier[i]!, isExact: false };
      }
    }

    return undefined;
  }

  private key(stageIndex: number, frameIndex: number): string {
    return `${stageIndex}:${frameIndex}`;
  }

  private buildInitialQueue(): void {
    if (this.sequences.length === 0) return;

    const subdivided = this.sequences.map((seq) => buildSubdividedIndices(seq.frameCount));
    const ordered: FrameTask[] = [];

    // 1. Stage 0 skeleton (first element is frame 0 -> immediate hero cover)
    for (const frameIndex of subdivided[0].skeleton) {
      const k = this.key(0, frameIndex);
      this.initialSkeletonKeys.add(k);
      ordered.push({ stageIndex: 0, frameIndex });
    }
    this.initialTargetCount = Math.max(this.initialSkeletonKeys.size, 1);

    // 2. Stage 0 full refinement
    for (const frameIndex of subdivided[0].refinement) {
      ordered.push({ stageIndex: 0, frameIndex });
    }

    // 3. Skeletons of Stages 1..N so fast scroll jumps never hit empty stages
    for (let s = 1; s < this.sequences.length; s++) {
      for (const frameIndex of subdivided[s].skeleton) {
        ordered.push({ stageIndex: s, frameIndex });
      }
    }

    // 4. Full refinement of Stages 1..N in sequential order
    for (let s = 1; s < this.sequences.length; s++) {
      for (const frameIndex of subdivided[s].refinement) {
        ordered.push({ stageIndex: s, frameIndex });
      }
    }

    this.queue = ordered;
  }

  private pump(): void {
    if (this.disposed) return;

    while (this.activeWorkers < this.maxConcurrency && this.queue.length > 0) {
      const next = this.queue.shift()!;
      const taskKey = this.key(next.stageIndex, next.frameIndex);
      if (this.requested.has(taskKey)) continue;

      this.requested.add(taskKey);
      this.activeWorkers++;
      void this.loadSingleFrame(next, taskKey);
    }
  }

  private async loadSingleFrame(task: FrameTask, taskKey: string): Promise<void> {
    const seq = this.sequences[task.stageIndex];
    if (!seq || this.disposed) {
      this.activeWorkers--;
      return;
    }

    const url = seq.getFrameUrl(task.frameIndex, this.variant);

    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;

      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error(`Failed to load ${url}`));
      });

      if (typeof img.decode === 'function') {
        await img.decode().catch(() => {});
      }

      if (!this.disposed) {
        this.frames[task.stageIndex][task.frameIndex] = img;
        if (this.initialSkeletonKeys.has(taskKey)) {
          this.initialLoadedCount++;
          const ratio = Math.min(this.initialLoadedCount / this.initialTargetCount, 1);
          this.onInitialProgress?.(ratio, this.initialLoadedCount >= this.initialTargetCount);
        }
        this.onFrameAvailable?.(task.stageIndex, task.frameIndex);
      }
    } catch {
      // Ignore single frame network transient error; nearest-frame fallback covers seamlessly
    } finally {
      this.activeWorkers--;
      if (!this.disposed) {
        this.pump();
      }
    }
  }
}
