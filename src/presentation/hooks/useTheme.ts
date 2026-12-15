import { useCallback, useEffect, useMemo, useState } from 'react';
import { ThemeService } from '../../application/themeService';
import { DEFAULT_THEME, type ThemeMode } from '../../domain/theme';
import { LocalThemeStorage } from '../../infrastructure/localThemeStorage';

/** Hook exposing the current theme and toggle action to presentation components. */
export function useTheme() {
  const service = useMemo(() => new ThemeService(new LocalThemeStorage()), []);
  const [theme, setTheme] = useState<ThemeMode>(DEFAULT_THEME);

  useEffect(() => {
    setTheme(service.initialize());
  }, [service]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => service.toggle(prev));
  }, [service]);

  return { theme, toggleTheme };
}
