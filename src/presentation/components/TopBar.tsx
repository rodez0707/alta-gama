import { type FormEvent, useState } from 'react';
import type { LanguageCode } from '../../domain/language';
import { LanguageSelector } from './LanguageSelector';

interface TopBarProps {
  language: LanguageCode;
  onSelectLanguage: (code: LanguageCode) => void;
}

const SECTION_KEYWORDS: { pattern: RegExp; targetId: string }[] = [
  { pattern: /about|pilar|patrimoni|legado/i, targetId: 'cierre-patrimonial' },
  { pattern: /contact|consulta|asesor|cita/i, targetId: 'consulta-privada' },
  { pattern: /cimiento|etapa|arquitect|obra/i, targetId: 'scrollytelling-track' },
];

/**
 * Minimalist transparent navigation bar with subtle-bordered search input,
 * About us / Contact links, and a luxury glassmorphism language selector.
 */
export function TopBar({ language, onSelectLanguage }: TopBarProps) {
  const [query, setQuery] = useState('');

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;

    const match = SECTION_KEYWORDS.find((item) => item.pattern.test(trimmed));
    const targetId = match ? match.targetId : 'cierre-patrimonial';
    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-transparent">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#scrollytelling-track"
          className="flex shrink-0 items-center gap-2.5 text-xs font-bold tracking-[0.2em] text-text-primary uppercase sm:text-sm"
        >
          <span className="inline-block h-2 w-2 rounded-full bg-accent-primary" aria-hidden="true" />
          Alta Gama
        </a>

        {/* Search + Navigation + Language Selector */}
        <div className="flex items-center gap-3 sm:gap-6">
          <form onSubmit={handleSearchSubmit} role="search" className="hidden sm:block">
            <label htmlFor="topbar-search" className="sr-only">
              Buscar en la página
            </label>
            <div className="flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--text-primary)_18%,transparent)] bg-transparent px-3.5 py-1.5 transition-colors focus-within:border-border-strong">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-3.5 w-3.5 text-text-muted"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                id="topbar-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar..."
                className="w-28 bg-transparent text-xs font-normal text-text-primary placeholder:text-text-muted focus:outline-none md:w-40"
              />
            </div>
          </form>

          <nav aria-label="Navegación principal" className="flex items-center gap-4 sm:gap-6">
            <a
              href="#cierre-patrimonial"
              className="text-xs font-medium tracking-wide text-text-secondary transition-colors hover:text-text-primary sm:text-sm"
            >
              About us
            </a>
            <a
              href="#consulta-privada"
              className="text-xs font-medium tracking-wide text-text-secondary transition-colors hover:text-text-primary sm:text-sm"
            >
              Contact
            </a>
          </nav>

          <LanguageSelector language={language} onSelect={onSelectLanguage} />
        </div>
      </div>
    </header>
  );
}
