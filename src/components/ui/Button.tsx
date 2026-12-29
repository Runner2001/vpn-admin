import { useSyncExternalStore } from "react";
import type React from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-[32px] px-[16px]",
  md: "h-[40px] px-[16px]",
  lg: "h-[48px] px-[24px]",
};

const TYPOGRAPHY_CLASSES: Record<ButtonSize, { english: string; myanmar: string }> = {
  sm: {
    english: "font-ds-english text-ds-english-button",
    myanmar: "font-ds-myanmar text-ds-myanmar-button",
  },
  md: {
    english: "font-ds-english text-ds-english-button",
    myanmar: "font-ds-myanmar text-ds-myanmar-button",
  },
  lg: {
    english: "font-ds-english text-ds-english-button-large",
    myanmar: "font-ds-myanmar text-ds-myanmar-button-large",
  },
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: [
    "bg-[var(--color-action-primary-default)] text-[var(--color-action-primary-foreground)]",
    "border border-[var(--color-action-primary-hover)]",
    "hover:bg-[var(--color-action-primary-hover)]",
    "active:bg-[var(--color-action-primary-hover)]",
    "disabled:bg-[var(--color-background-disabled)] disabled:text-[var(--color-text-disabled)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
  secondary: [
    "bg-[var(--color-background-surface)] text-[var(--color-text-primary)]",
    "border border-[var(--color-border-strong)]",
    "hover:bg-[var(--color-background-surface-muted)]",
    "active:bg-[var(--color-background-surface-strong)]",
    "disabled:bg-[var(--color-background-disabled)] disabled:text-[var(--color-text-disabled)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
  tertiary: [
    "bg-transparent text-[var(--color-text-primary)] border border-transparent",
    "hover:bg-[var(--color-background-surface-strong)]",
    "active:bg-[var(--color-background-surface-strong)]",
    "disabled:bg-transparent disabled:text-[var(--color-text-disabled)] disabled:border-transparent",
  ].join(" "),
  danger: [
    "bg-[var(--color-action-destructive-default)] text-[var(--color-action-destructive-foreground)]",
    "border border-[var(--color-action-destructive-hover)]",
    "hover:bg-[var(--color-action-destructive-hover)]",
    "active:bg-[var(--color-action-destructive-hover)]",
    "disabled:bg-[var(--color-background-disabled)] disabled:text-[var(--color-text-disabled)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
};

function subscribeToDocumentLanguage(onChange: () => void) {
  if (typeof MutationObserver === "undefined" || typeof document === "undefined") {
    return () => {};
  }
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  return () => observer.disconnect();
}

function getDocumentLanguage() {
  return typeof document === "undefined" ? "en" : document.documentElement.lang || "en";
}

function getServerLanguage() {
  return "en";
}

function isMyanmarLanguage(lang: string | undefined) {
  return Boolean(lang && lang.trim().toLowerCase().startsWith("my"));
}

/**
 * Flat design-system Button matching Figma `04 — Components`
 * (`Button/Primary`, `Secondary`, `Tertiary`, `Danger`).
 *
 * Labels use the generated English/Button and English/Button Large text styles,
 * or their Myanmar counterparts when `lang` (or the document language) is `my`.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  type = "button",
  lang,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const documentLanguage = useSyncExternalStore(
    subscribeToDocumentLanguage,
    getDocumentLanguage,
    getServerLanguage,
  );
  const isMyanmar = isMyanmarLanguage(lang ?? documentLanguage);
  const typography = TYPOGRAPHY_CLASSES[size];
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      lang={lang}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        "inline-flex items-center justify-center gap-[8px] rounded-[4px] transition-colors select-none",
        "focus:outline-none focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
        "disabled:cursor-not-allowed",
        "font-ds-semibold",
        SIZE_CLASSES[size],
        isMyanmar ? typography.myanmar : typography.english,
        VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
