/** Supported application color themes. */
export type ThemeMode = 'light' | 'dark';

export const DEFAULT_THEME: ThemeMode = 'dark';

/** Port for persisting and applying the active theme (Dependency Inversion). */
export interface ThemeStorage {
  getTheme(): ThemeMode;
  saveTheme(theme: ThemeMode): void;
  applyTheme(theme: ThemeMode): void;
}
