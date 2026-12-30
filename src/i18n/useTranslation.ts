import { useContext } from "react";
import { LanguageContext, type LanguageContextValue } from "./languageContext";
import { formatDate as formatDateForLanguage } from "../utils/format";

export interface TranslationHelpers extends LanguageContextValue {
  formatDate: (value?: string | null) => string;
  timeAgo: (value?: string | null) => string;
}

export function useTranslation(): TranslationHelpers {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useTranslation must be used inside LanguageProvider");
  }

  const { language, setLanguage, t, tPlural } = context;

  return {
    language,
    setLanguage,
    t,
    tPlural,
    formatDate: (value) => formatDateForLanguage(value, language),
    timeAgo: (value) => {
      if (!value) return "—";
      const timestamp = new Date(value).getTime();
      if (Number.isNaN(timestamp)) return "—";
      const secs = Math.max(0, Math.round((Date.now() - timestamp) / 1000));
      if (secs < 90) return t("time.justNow");
      const mins = Math.round(secs / 60);
      if (mins < 60) return t("time.minutesAgo", { count: mins });
      const hours = Math.round(mins / 60);
      if (hours < 48) {
        return tPlural("time.hoursAgo.one", "time.hoursAgo.other", hours);
      }
      const days = Math.round(hours / 24);
      return tPlural("time.daysAgo.one", "time.daysAgo.other", days);
    },
  };
}

export default useTranslation;
