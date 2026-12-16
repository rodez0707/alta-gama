import type { ThemeMode } from '../../domain/theme';

interface SiteFooterProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

/** Minimalist institutional brand footer with a discreet theme toggle. */
export function SiteFooter({ theme, onToggleTheme }: SiteFooterProps) {
  const isDark = theme === 'dark';
  const nextModeLabel = isDark ? 'Light' : 'Dark';

  return (
    <footer className="border-t border-border-subtle bg-bg-primary py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="inline-block h-2 w-2 rounded-full bg-accent-primary" aria-hidden="true" />
          <span className="text-xs font-bold tracking-[0.2em] text-text-primary uppercase">
            Alta Gama
          </span>
          <span className="text-xs text-text-muted">· Arquitectura &amp; Patrimonio</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-text-muted">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Cambiar a modo ${nextModeLabel}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-text-muted transition-colors hover:text-text-primary focus-visible:outline-2 focus-visible:outline-accent-primary"
          >
            {isDark ? (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-3.5 w-3.5 text-accent-primary"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41" />
              </svg>
            ) : (
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-3.5 w-3.5 text-accent-primary"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
              </svg>
            )}
            <span>Modo {nextModeLabel}</span>
          </button>

          <a
            href="#scrollytelling-track"
            className="transition-colors hover:text-text-primary"
          >
            Volver al inicio
          </a>
          <span>© {new Date().getFullYear()} Alta Gama. Todos los derechos reservados.</span>
        </div>
      </div>
    </footer>
  );
}
