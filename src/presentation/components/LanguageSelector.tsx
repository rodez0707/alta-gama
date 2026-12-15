import { useEffect, useRef, useState } from 'react';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../../domain/language';

interface LanguageSelectorProps {
  language: LanguageCode;
  onSelect: (code: LanguageCode) => void;
}

/**
 * Minimalist language selector that opens a floating luxury glassmorphism
 * panel styled with semantic tokens.
 */
export function LanguageSelector({ language, onSelect }: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const currentOption =
    SUPPORTED_LANGUAGES.find((item) => item.code === language) ?? SUPPORTED_LANGUAGES[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label="Seleccionar idioma"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--text-primary)_18%,transparent)] bg-transparent px-3.5 py-1.5 text-xs font-semibold tracking-wider text-text-primary transition-colors hover:border-border-strong focus-visible:outline-2 focus-visible:outline-accent-primary"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className="h-3.5 w-3.5 text-accent-primary"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 1 0 18M12 3a14.5 14.5 0 0 0 0 18" />
        </svg>
        <span>{currentOption.label}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-3.5 w-3.5 text-text-muted transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-label="Idiomas disponibles"
          className="absolute right-0 mt-3 w-48 overflow-hidden rounded-2xl border border-[color-mix(in_srgb,var(--text-primary)_14%,transparent)] p-2 backdrop-blur-xl"
          style={{
            background:
              'linear-gradient(135deg, color-mix(in srgb, var(--bg-elevated) 68%, transparent) 0%, color-mix(in srgb, var(--bg-secondary) 44%, transparent) 100%)',
            boxShadow:
              'inset 0 1px 0 0 color-mix(in srgb, var(--text-primary) 20%, transparent), 0 24px 48px -20px color-mix(in srgb, var(--bg-primary) 92%, transparent)',
          }}
        >
          <div
            aria-hidden="true"
            className="mx-2 mb-1.5 h-px w-10"
            style={{
              background: 'linear-gradient(to right, var(--accent-primary), transparent)',
            }}
          />
          <ul className="space-y-0.5">
            {SUPPORTED_LANGUAGES.map((option) => {
              const isSelected = option.code === language;
              return (
                <li key={option.code}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(option.code);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? 'bg-[color-mix(in_srgb,var(--accent-primary)_16%,transparent)] font-semibold text-accent-primary'
                        : 'font-medium text-text-secondary hover:bg-[color-mix(in_srgb,var(--text-primary)_8%,transparent)] hover:text-text-primary'
                    }`}
                  >
                    <span>{option.nativeName}</span>
                    <span className="text-[11px] tracking-wider uppercase opacity-80">
                      {option.label}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
