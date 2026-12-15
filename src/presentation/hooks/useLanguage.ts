import { useCallback, useEffect, useMemo, useState } from 'react';
import { LanguageService } from '../../application/languageService';
import { DEFAULT_LANGUAGE, type LanguageCode } from '../../domain/language';
import { LocalLanguageStorage } from '../../infrastructure/localLanguageStorage';

/** Hook exposing the active language and selection handler to presentation components. */
export function useLanguage() {
  const service = useMemo(() => new LanguageService(new LocalLanguageStorage()), []);
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);

  useEffect(() => {
    setLanguage(service.initialize());
  }, [service]);

  const selectLanguage = useCallback(
    (code: LanguageCode) => {
      setLanguage(service.select(code));
    },
    [service],
  );

  return { language, selectLanguage };
}
