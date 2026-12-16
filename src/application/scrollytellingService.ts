import type {
  ResolvedScrollytellingStage,
  ScrollytellingStage,
  StageId,
  StageMediaResolver,
} from '../domain/scrollytelling';

/**
 * Coordinates scrollytelling stage definitions with their resolved media assets
 * and WebP frame sequence descriptors through an injected StageMediaResolver port.
 */
export class ScrollytellingService {
  private readonly stages: readonly ScrollytellingStage[];
  private readonly mediaResolver: StageMediaResolver;

  constructor(stages: readonly ScrollytellingStage[], mediaResolver: StageMediaResolver) {
    this.stages = stages;
    this.mediaResolver = mediaResolver;
  }

  getActiveStages(): readonly ResolvedScrollytellingStage[] {
    return this.stages.flatMap((stage) => {
      const videoSrc = this.mediaResolver.resolveVideo(stage.id);
      if (!videoSrc) return [];

      const sequence = this.mediaResolver.resolveSequence?.(stage.id, stage.frameCount);
      return [{ stage, videoSrc, sequence }];
    });
  }

  getStageById(id: StageId): ResolvedScrollytellingStage | undefined {
    const stage = this.stages.find((item) => item.id === id);
    if (!stage) return undefined;

    const videoSrc = this.mediaResolver.resolveVideo(stage.id);
    if (!videoSrc) return undefined;

    const sequence = this.mediaResolver.resolveSequence?.(stage.id, stage.frameCount);
    return { stage, videoSrc, sequence };
  }
}
