import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  type LanguageCode,
  type LanguageStorage,
} from '../domain/language';

const LANGUAGE_STORAGE_KEY = 'alta-gama-language';

/** Browser adapter for persisting and applying the active language. */
export class LocalLanguageStorage implements LanguageStorage {
  getLanguage(): LanguageCode {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored && SUPPORTED_LANGUAGES.some((item) => item.code === stored)) {
      return stored as LanguageCode;
    }
    return DEFAULT_LANGUAGE;
  }

  saveLanguage(code: LanguageCode): void {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
  }

  applyLanguage(code: LanguageCode): void {
    document.documentElement.lang = code;
  }
}
