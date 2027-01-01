import type { Language } from "./translations";

export type TypographyRole =
  | "caption"
  | "bodySmall"
  | "body"
  | "titleSmall"
  | "title"
  | "headingSmall"
  | "heading"
  | "headingLarge"
  | "display"
  | "button"
  | "buttonLarge";

// Keep full utility class names as literals so Tailwind can detect them at build time.
const TYPOGRAPHY_CLASSES: Record<Language, Record<TypographyRole, string>> = {
  en: {
    caption: "font-ds-english text-ds-english-caption font-ds-regular",
    bodySmall: "font-ds-english text-ds-english-body-small font-ds-regular",
    body: "font-ds-english text-ds-english-body font-ds-regular",
    titleSmall: "font-ds-english text-ds-english-title-small font-ds-medium",
    title: "font-ds-english text-ds-english-title font-ds-medium",
    headingSmall: "font-ds-english text-ds-english-heading-small font-ds-semibold",
    heading: "font-ds-english text-ds-english-heading font-ds-semibold",
    headingLarge: "font-ds-english text-ds-english-heading-large font-ds-bold",
    display: "font-ds-english text-ds-english-display font-ds-bold",
    button: "font-ds-english text-ds-english-button font-ds-semibold",
    buttonLarge: "font-ds-english text-ds-english-button-large font-ds-semibold",
  },
  my: {
    caption: "font-ds-myanmar text-ds-myanmar-caption font-ds-regular",
    bodySmall: "font-ds-myanmar text-ds-myanmar-body-small font-ds-regular",
    body: "font-ds-myanmar text-ds-myanmar-body font-ds-regular",
    titleSmall: "font-ds-myanmar text-ds-myanmar-title-small font-ds-medium",
    title: "font-ds-myanmar text-ds-myanmar-title font-ds-medium",
    headingSmall: "font-ds-myanmar text-ds-myanmar-heading-small font-ds-semibold",
    heading: "font-ds-myanmar text-ds-myanmar-heading font-ds-semibold",
    headingLarge: "font-ds-myanmar text-ds-myanmar-heading-large font-ds-bold",
    display: "font-ds-myanmar text-ds-myanmar-display font-ds-bold",
    button: "font-ds-myanmar text-ds-myanmar-button font-ds-semibold",
    buttonLarge: "font-ds-myanmar text-ds-myanmar-button-large font-ds-semibold",
  },
};

/** Returns generated family, size, line-height, letter-spacing, and weight utilities for a text style. */
export function typographyClass(language: Language, role: TypographyRole): string {
  return TYPOGRAPHY_CLASSES[language][role];
}
