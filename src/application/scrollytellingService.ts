import type {
  ResolvedScrollytellingStage,
  ScrollytellingStage,
  StageId,
  StageMediaResolver,
} from '../domain/scrollytelling';

/**
 * Coordinates scrollytelling stage definitions with their resolved media assets
 * through an injected StageMediaResolver port.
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
      return videoSrc ? [{ stage, videoSrc }] : [];
    });
  }

  getStageById(id: StageId): ResolvedScrollytellingStage | undefined {
    const stage = this.stages.find((item) => item.id === id);
    if (!stage) return undefined;

    const videoSrc = this.mediaResolver.resolveVideo(stage.id);
    return videoSrc ? { stage, videoSrc } : undefined;
  }
}
