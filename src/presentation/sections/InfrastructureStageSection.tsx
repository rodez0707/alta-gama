import type { ScrollytellingStage } from '../../domain/scrollytelling';
import { ScrollytellingVideoStage } from '../components/ScrollytellingVideoStage';

interface InfrastructureStageSectionProps {
  stage: ScrollytellingStage;
  videoSrc: string;
}

/** Stage 2 section: Infraestructura, Financiamiento y Viabilidad. */
export function InfrastructureStageSection({ stage, videoSrc }: InfrastructureStageSectionProps) {
  return <ScrollytellingVideoStage stage={stage} videoSrc={videoSrc} />;
}
