import { DEFAULT_THEME, type ThemeMode, type ThemeStorage } from '../domain/theme';

const THEME_STORAGE_KEY = 'alta-gama-theme';

/** Browser adapter for persisting and applying theme mode via data-theme. */
export class LocalThemeStorage implements ThemeStorage {
  getTheme(): ThemeMode {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
    return DEFAULT_THEME;
  }

  saveTheme(theme: ThemeMode): void {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }

  applyTheme(theme: ThemeMode): void {
    document.documentElement.setAttribute('data-theme', theme);
  }
}
