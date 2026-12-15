/** Supported UI language codes. */
export type LanguageCode = 'es' | 'en' | 'fr' | 'pt';

export interface LanguageOption {
  readonly code: LanguageCode;
  readonly label: string;
  readonly nativeName: string;
}

export const DEFAULT_LANGUAGE: LanguageCode = 'es';

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'es', label: 'ES', nativeName: 'Español' },
  { code: 'en', label: 'EN', nativeName: 'English' },
  { code: 'fr', label: 'FR', nativeName: 'Français' },
  { code: 'pt', label: 'PT', nativeName: 'Português' },
];

/** Port for persisting and applying the active language (Dependency Inversion). */
export interface LanguageStorage {
  getLanguage(): LanguageCode;
  saveLanguage(code: LanguageCode): void;
  applyLanguage(code: LanguageCode): void;
}
