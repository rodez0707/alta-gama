import { useRef } from 'react';
import type { ScrollytellingStage } from '../../domain/scrollytelling';
import { useScrollVideo } from '../hooks/useScrollVideo';

interface ScrollytellingVideoStageProps {
  stage: ScrollytellingStage;
  videoSrc: string;
  isPrimaryHero?: boolean;
}

/**
 * Reusable scrollytelling video stage: full-bleed sticky video with smooth
 * damped scrubbing, light backdrop blur, and right-to-left end-of-section reveal.
 */
export function ScrollytellingVideoStage({
  stage,
  videoSrc,
  isPrimaryHero = false,
}: ScrollytellingVideoStageProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const { isTextVisible, reducedMotion } = useScrollVideo(containerRef, videoRef);

  const showText = reducedMotion || isTextVisible;
  const HeadingTag = isPrimaryHero ? 'h1' : 'h2';

  return (
    <section
      id={stage.anchorId}
      ref={containerRef}
      aria-label={stage.title}
      className="relative min-h-[260vh] w-full bg-bg-primary md:min-h-[320vh]"
    >
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col justify-end overflow-hidden">
        {/* Background Video Layer */}
        <video
          ref={videoRef}
          src={videoSrc}
          muted
          playsInline
          preload="auto"
          aria-label={stage.mediaAlt}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* End-of-Section Light Blur & Contrast Layer */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 backdrop-blur-xs ${
            reducedMotion ? '' : 'transition-opacity duration-700 ease-out'
          } ${showText ? 'opacity-100' : 'opacity-0'}`}
          style={{
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--bg-primary) 72%, transparent) 0%, color-mix(in srgb, var(--bg-primary) 30%, transparent) 55%, transparent 100%)',
          }}
        />

        {/* End-of-Section Editorial Title (Right-to-Left Reveal, No Boxes) */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 sm:pb-14 lg:px-8">
          <div
            className={`max-w-2xl ${
              reducedMotion ? '' : 'transition-all duration-700 ease-out'
            } ${
              showText
                ? 'translate-x-0 opacity-100'
                : 'pointer-events-none translate-x-12 opacity-0'
            }`}
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-accent-primary uppercase sm:text-sm">
              {stage.eyebrow}
            </p>
            <HeadingTag className="mt-2 text-3xl font-bold tracking-tight text-text-primary sm:text-5xl lg:text-6xl">
              {stage.title}
            </HeadingTag>
            <p className="mt-3 text-sm font-medium text-text-secondary sm:text-base">
              {stage.subtitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
