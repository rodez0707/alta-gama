import type { ThemeMode } from '../../domain/theme';

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

/** Minimal theme switcher using strictly semantic design tokens. */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const nextLabel = theme === 'dark' ? 'Modo Light' : 'Modo Dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      className="rounded-lg border border-border-strong bg-bg-secondary px-4 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-bg-elevated focus-visible:outline-2 focus-visible:outline-accent-primary"
    >
      {nextLabel}
    </button>
  );
}
