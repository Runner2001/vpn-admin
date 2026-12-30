import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  isLanguage,
  translate,
  type Language,
  type TranslationKey,
  type TranslationParams,
} from "./translations";
import { LanguageContext, type LanguageContextValue } from "./languageContext";

function readStoredLanguage(): Language {
  if (typeof window === "undefined") return DEFAULT_LANGUAGE;
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return isLanguage(stored) ? stored : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

function applyDocumentLanguage(language: Language) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.documentElement.dir = "ltr";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const initial = readStoredLanguage();
    applyDocumentLanguage(initial);
    return initial;
  });

  useEffect(() => {
    applyDocumentLanguage(language);
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Storage may be unavailable (private mode / blocked cookies); keep in-memory language.
    }
  }, [language]);

  // Keep the translation function identity stable while always reading the
  // latest language, so effects that depend on `t` do not re-fetch on switch.
  const languageRef = useRef<Language>(language);
  const setLanguage = useCallback((next: Language) => {
    const valid = isLanguage(next) ? next : DEFAULT_LANGUAGE;
    languageRef.current = valid;
    setLanguageState(valid);
  }, []);
  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(languageRef.current, key, params),
    [],
  );
  const tPlural = useCallback(
    (
      one: TranslationKey,
      other: TranslationKey,
      count: number,
      params?: TranslationParams,
    ) => translate(languageRef.current, count === 1 ? one : other, { ...params, count }),
    [],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, t, tPlural }),
    [language, setLanguage, t, tPlural],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export default LanguageProvider;
