import type { StageId, StageMediaResolver } from '../domain/scrollytelling';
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

/** Infrastructure adapter resolving optimized MP4 assets for each scrollytelling stage. */
export class StageMediaRegistry implements StageMediaResolver {
  resolveVideo(stageId: StageId): string | undefined {
    return STAGE_VIDEO_MAP[stageId];
  }
}
