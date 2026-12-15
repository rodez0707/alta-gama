import type { ScrollytellingStage } from '../../domain/scrollytelling';
import { ScrollytellingVideoStage } from '../components/ScrollytellingVideoStage';

interface HeroFoundationSectionProps {
  stage: ScrollytellingStage;
  videoSrc: string;
}

/** Stage 1 section: Subsuelo, Protección Legal y Estructura. */
export function HeroFoundationSection({ stage, videoSrc }: HeroFoundationSectionProps) {
  return <ScrollytellingVideoStage stage={stage} videoSrc={videoSrc} isPrimaryHero />;
}
