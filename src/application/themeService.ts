import type { ThemeMode, ThemeStorage } from '../domain/theme';

/**
 * Coordinates reading, toggling, and applying the active theme
 * through an injected ThemeStorage port.
 */
export class ThemeService {
  private readonly storage: ThemeStorage;

  constructor(storage: ThemeStorage) {
    this.storage = storage;
  }

  initialize(): ThemeMode {
    const current = this.storage.getTheme();
    this.storage.applyTheme(current);
    return current;
  }

  toggle(current: ThemeMode): ThemeMode {
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    this.storage.saveTheme(next);
    this.storage.applyTheme(next);
    return next;
  }
}
