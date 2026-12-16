import type {
  FrameVariant,
  StageFrameSequence,
  StageId,
  StageMediaResolver,
} from '../domain/scrollytelling';
import secuencia1Video from '../img/optimized/Secuencia_1.mp4';
import secuencia2Video from '../img/optimized/Secuencia_2.mp4';
import secuencia3Video from '../img/optimized/Secuencia_3.mp4';
import secuencia4Video from '../img/optimized/Secuencia_4.mp4';

const STAGE_VIDEO_MAP: Partial<Record<StageId, string>> = {
  foundation: secuencia1Video,
  structure: secuencia2Video,
  facade: secuencia3Video,
  legacy: secuencia4Video,
};

function formatFrameNumber(zeroBasedIndex: number): string {
  return String(zeroBasedIndex + 1).padStart(3, '0');
}

/**
 * Infrastructure adapter resolving both backup optimized MP4 assets and
 * static CDN WebP frame sequences (`public/frames/{desktop|mobile}/{stageId}/###.webp`).
 */
export class StageMediaRegistry implements StageMediaResolver {
  resolveVideo(stageId: StageId): string | undefined {
    return STAGE_VIDEO_MAP[stageId];
  }

  resolveSequence(stageId: StageId, frameCount: number): StageFrameSequence | undefined {
    if (!STAGE_VIDEO_MAP[stageId]) return undefined;

    return {
      stageId,
      frameCount,
      getFrameUrl(frameIndex: number, variant: FrameVariant): string {
        const clamped = Math.min(Math.max(frameIndex, 0), frameCount - 1);
        return `/frames/${variant}/${stageId}/${formatFrameNumber(clamped)}.webp`;
      },
    };
  }
}
