import { useTranslation } from "./useTranslation";
import { SUPPORTED_LANGUAGES, type Language } from "./translations";

const LANGUAGE_LABEL_KEYS: Record<Language, "common.languageEnglish" | "common.languageMyanmar"> = {
  en: "common.languageEnglish",
  my: "common.languageMyanmar",
};

const LANGUAGE_TYPOGRAPHY: Record<Language, string> = {
  en: "font-ds-english text-ds-english-caption",
  my: "font-ds-myanmar text-ds-myanmar-caption",
};

/**
 * Reusable accessible language selector shared by the dashboard Header,
 * LoginScreen, and public CustomerUsagePage.
 *
 * Renders a compact segmented control using existing design-system tokens.
 * The active language is indicated both by `aria-pressed` and a filled state.
 */
export function LanguageSwitcher({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("common.selectLanguage")}
      className={`inline-flex shrink-0 items-center rounded-[4px] border border-[var(--color-border-strong)] bg-[var(--color-background-surface)] p-0.5 ${className}`}
    >
      {SUPPORTED_LANGUAGES.map((code) => {
        const isActive = language === code;
        return (
          <button
            key={code}
            type="button"
            lang={code}
            aria-pressed={isActive}
            onClick={() => setLanguage(code)}
            className={[
              "inline-flex h-[26px] min-w-8 items-center justify-center rounded-[3px] px-2.5 whitespace-nowrap transition-colors",
              "focus:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
              isActive
                ? "bg-[var(--color-action-primary-default)] text-[var(--color-action-primary-foreground)]"
                : "text-[var(--color-text-secondary)] hover:bg-[var(--color-background-surface-muted)] hover:text-[var(--color-text-primary)]",
            ].join(" ")}
          >
            <span
              className={`${LANGUAGE_TYPOGRAPHY[code]} ${
                isActive ? "font-ds-semibold" : "font-ds-medium"
              }`}
            >
              {t(LANGUAGE_LABEL_KEYS[code])}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default LanguageSwitcher;
