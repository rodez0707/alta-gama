import { type CSSProperties, useRef } from 'react';
import type { ResolvedScrollytellingStage } from '../../domain/scrollytelling';
import { useUnifiedScrollTrack } from '../hooks/useUnifiedScrollTrack';

interface UnifiedScrollytellingSectionProps {
  stages: readonly ResolvedScrollytellingStage[];
}

/**
 * Unified continuous scrollytelling viewport: layers all stage videos inside
 * one fixed sticky frame with seamless crossfade transitions and progressive narrative.
 */
export function UnifiedScrollytellingSection({ stages }: UnifiedScrollytellingSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { activeStageIndex, isNarrativeVisible, reducedMotion, registerVideo } =
    useUnifiedScrollTrack(containerRef, stages.length);

  const activeItem = stages[activeStageIndex];
  if (!activeItem) return null;

  const { stage: activeStage } = activeItem;
  const showNarrative = reducedMotion || isNarrativeVisible;
  const useBlur = activeStage.blurOnReveal !== false;
  const isRightAligned = activeStage.textAlign === 'right';
  const HeadingTag = activeStage.stepNumber === 1 ? 'h1' : 'h2';

  const stageCount = Math.max(stages.length, 1);

  return (
    <section
      id="scrollytelling-track"
      ref={containerRef}
      aria-label="Recorrido arquitectónico De los Cimientos al Legado"
      className="relative min-h-[var(--mobile-track-h)] w-full bg-bg-primary md:min-h-[var(--desktop-track-h)]"
      style={
        {
          '--mobile-track-h': `${stageCount * 420}vh`,
          '--desktop-track-h': `${stageCount * 260}vh`,
        } as CSSProperties
      }
    >
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-end overflow-hidden">
        {/* Stacked Full-Bleed Video Layers (Identical Framing) */}
        {stages.map(({ stage, videoSrc }, index) => (
          <video
            key={stage.id}
            ref={registerVideo(index)}
            src={videoSrc}
            muted
            playsInline
            preload="auto"
            aria-label={stage.mediaAlt}
            style={{
              opacity: reducedMotion ? (index === activeStageIndex ? 1 : 0) : index === 0 ? 1 : 0,
            }}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center will-change-[opacity]"
          />
        ))}

        {/* End-of-Stage Contrast & Optional Blur Layer */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            useBlur ? 'backdrop-blur-xs' : ''
          } ${reducedMotion ? '' : 'transition-opacity duration-700 ease-out'} ${
            showNarrative ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            background: isRightAligned
              ? 'linear-gradient(to left, color-mix(in srgb, var(--bg-primary) 72%, transparent) 0%, color-mix(in srgb, var(--bg-primary) 26%, transparent) 45%, transparent 75%)'
              : 'linear-gradient(to top, color-mix(in srgb, var(--bg-primary) 72%, transparent) 0%, color-mix(in srgb, var(--bg-primary) 30%, transparent) 55%, transparent 100%)',
          }}
        />

        {/* Progressive Narrative & Minimal Stage Indicator */}
        <div
          className={`relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 pb-10 sm:items-end sm:justify-between sm:px-6 sm:pb-14 lg:px-8 ${
            isRightAligned ? 'sm:flex-row-reverse' : 'sm:flex-row'
          }`}
        >
          <div
            key={activeStage.id}
            className={`max-w-2xl ${isRightAligned ? 'ml-auto text-right' : ''} ${
              reducedMotion ? '' : 'transition-all duration-700 ease-out'
            } ${
              showNarrative
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none translate-x-12 opacity-0'
            }`}
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-primary uppercase sm:text-sm">
              {activeStage.eyebrow}
            </p>
            <HeadingTag className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
              {activeStage.title}
            </HeadingTag>
            <p className="mt-3 text-sm font-medium text-text-secondary sm:text-base">
              {activeStage.subtitle}
            </p>
          </div>

          {/* Minimal Stage Progress Indicator */}
          <div
            aria-label="Progreso de etapas"
            className={`flex items-center gap-3 ${
              isRightAligned ? 'self-start' : 'self-start sm:self-end'
            }`}
          >
            {stages.map(({ stage }, index) => {
              const isCurrent = index === activeStageIndex;
              return (
                <div key={stage.id} className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold tabular-nums transition-colors ${
                      isCurrent ? 'text-accent-primary' : 'text-text-muted'
                    }`}
                  >
                    {String(stage.stepNumber).padStart(2, '0')}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-0.5 transition-all duration-300 ${
                      isCurrent ? 'w-8 bg-accent-primary' : 'w-4 bg-border-strong'
                    }`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
