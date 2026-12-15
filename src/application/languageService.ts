import type { LanguageCode, LanguageStorage } from '../domain/language';

/** Coordinates reading, selecting, and applying the active UI language. */
export class LanguageService {
  private readonly storage: LanguageStorage;

  constructor(storage: LanguageStorage) {
    this.storage = storage;
  }

  initialize(): LanguageCode {
    const current = this.storage.getLanguage();
    this.storage.applyLanguage(current);
    return current;
  }

  select(code: LanguageCode): LanguageCode {
    this.storage.saveLanguage(code);
    this.storage.applyLanguage(code);
    return code;
  }
}
