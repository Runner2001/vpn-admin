import { useSyncExternalStore } from "react";
import type React from "react";
import { Loader2 } from "lucide-react";
import {
  BUTTON_BASE_CLASSES,
  BUTTON_ICON_CLASSES,
  BUTTON_VARIANT_CLASSES,
  getButtonStateClasses,
  type ButtonSize,
  type ButtonVariant,
} from "./buttonStyles";

export type { ButtonSize, ButtonVariant } from "./buttonStyles";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
}

const SIZE_CLASSES: Record<
  ButtonSize,
  { height: string; pl: string; pr: string; prWithTrailingIcon: string }
> = {
  responsive: {
    height: "h-[48px] min-[600px]:h-[40px] min-[1200px]:h-[32px]",
    pl: "pl-5 min-[600px]:pl-4 min-[1200px]:pl-3",
    pr: "pr-5 min-[600px]:pr-4 min-[1200px]:pr-3",
    prWithTrailingIcon: "pr-4 min-[600px]:pr-3 min-[1200px]:pr-2",
  },
  sm: { height: "h-[32px]", pl: "pl-3", pr: "pr-3", prWithTrailingIcon: "pr-2" },
  md: { height: "h-[40px]", pl: "pl-4", pr: "pr-4", prWithTrailingIcon: "pr-3" },
  lg: { height: "h-[48px]", pl: "pl-5", pr: "pr-5", prWithTrailingIcon: "pr-4" },
};

const TYPOGRAPHY_CLASSES: Record<ButtonSize, { english: string; myanmar: string }> = {
  responsive: {
    english: "font-ds-english text-ds-english-button-large min-[600px]:text-ds-english-button",
    myanmar: "font-ds-myanmar text-ds-myanmar-button-large min-[600px]:text-ds-myanmar-button",
  },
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

function ButtonIcon({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>
      {children}
    </span>
  );
}

/**
 * Flat design-system Button matching Figma `04 — Components`
 * (`Button/Primary`, `Secondary`, `Tertiary`, `Danger`).
 *
 * Labels use the generated English/Button and English/Button Large text styles,
 * or their Myanmar counterparts when `lang` (or the document language) is `my`.
 * Optional leading/trailing icons render at 16px in the button text color.
 * The default `responsive` size uses lg below 600px, md at 600–1199px, and sm
 * at 1200px and above; `sm`, `md`, and `lg` remain available as fixed sizes.
 */
export function Button({
  variant = "primary",
  size = "responsive",
  loading = false,
  fullWidth = false,
  leadingIcon,
  trailingIcon,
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
  const sizeClasses = SIZE_CLASSES[size];
  const isDisabled = Boolean(disabled || loading);
  const resolvedLeadingIcon = loading ? (
    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
  ) : (
    leadingIcon
  );

  return (
    <button
      type={type}
      lang={lang}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        BUTTON_BASE_CLASSES,
        getButtonStateClasses(Boolean(isDisabled)),
        fullWidth ? "w-full" : "w-fit",
        "font-ds-semibold",
        sizeClasses.height,
        sizeClasses.pl,
        trailingIcon ? sizeClasses.prWithTrailingIcon : sizeClasses.pr,
        isMyanmar ? typography.myanmar : typography.english,
        BUTTON_VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {resolvedLeadingIcon ? <ButtonIcon>{resolvedLeadingIcon}</ButtonIcon> : null}
      {children}
      {trailingIcon ? <ButtonIcon>{trailingIcon}</ButtonIcon> : null}
    </button>
  );
}
