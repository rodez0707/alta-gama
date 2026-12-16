import { type CSSProperties, useRef } from 'react';
import type { ResolvedScrollytellingStage } from '../../domain/scrollytelling';
import { useCanvasScrollTrack } from '../hooks/useCanvasScrollTrack';

interface UnifiedScrollytellingSectionProps {
  stages: readonly ResolvedScrollytellingStage[];
}

/**
 * Unified 60/120fps Canvas scrollytelling viewport: renders progressive WebP
 * sequences inside one stable sticky frame (`100svh` mobile / `100dvh` desktop)
 * with cinema cross-dissolves, sub-frame optical blending, and stage narrative.
 */
export function UnifiedScrollytellingSection({ stages }: UnifiedScrollytellingSectionProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const {
    activeStageIndex,
    isNarrativeVisible,
    reducedMotion,
    initialLoadRatio,
    isInitialReady,
  } = useCanvasScrollTrack(containerRef, viewportRef, canvasRef, stages);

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
          '--mobile-track-h': `${stageCount * 300}svh`,
          '--desktop-track-h': `${stageCount * 260}vh`,
        } as CSSProperties
      }
    >
      <div
        ref={viewportRef}
        className="sticky top-0 flex h-[100svh] w-full flex-col justify-end overflow-hidden md:h-[100dvh]"
      >
        {/* High-Refresh-Rate WebP Sequence Canvas */}
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={activeStage.mediaAlt}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Ultra-Minimalist Initial Skeleton Hairline Loader */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 h-0.5 overflow-hidden bg-transparent transition-opacity duration-500 ${
            isInitialReady ? 'opacity-0' : 'opacity-80'
          }`}
        >
          <div
            className="h-full origin-left bg-accent-primary transition-transform duration-150 ease-out"
            style={{ transform: `scaleX(${initialLoadRatio})` }}
          />
        </div>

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
