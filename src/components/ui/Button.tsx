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
  sm: "h-[32px] px-[16px] text-[14px] leading-none font-normal",
  md: "h-[40px] px-[16px] text-[14px] leading-none font-normal",
  lg: "h-[48px] px-[24px] text-[16px] leading-none font-normal",
};

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: [
    "bg-[var(--color-action-primary-default)] text-[var(--color-text-on-primary,#ffffff)]",
    "border border-[var(--color-action-primary-hover)]",
    "hover:bg-[var(--color-action-primary-hover)]",
    "active:bg-[var(--color-action-primary-hover)]",
    "disabled:bg-[var(--color-action-disabled-bg,#e2e8f0)] disabled:text-[var(--color-action-disabled-text,#94a3b8)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
  secondary: [
    "bg-[var(--color-surface-default,#ffffff)] text-[var(--color-text-primary)]",
    "border border-[var(--color-border-strong)]",
    "hover:bg-[var(--color-surface-muted)]",
    "active:bg-[var(--color-surface-strong)]",
    "disabled:bg-[var(--color-action-disabled-bg,#e2e8f0)] disabled:text-[var(--color-action-disabled-text,#94a3b8)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
  tertiary: [
    "bg-transparent text-[var(--color-text-primary)] border border-transparent",
    "hover:bg-[var(--color-surface-strong)]",
    "active:bg-[var(--color-surface-strong)]",
    "disabled:bg-transparent disabled:text-[var(--color-action-disabled-text,#94a3b8)] disabled:border-transparent",
  ].join(" "),
  danger: [
    "bg-[var(--color-action-destructive-default)] text-[var(--color-text-on-primary,#ffffff)]",
    "border border-[var(--color-action-destructive-hover)]",
    "hover:bg-[var(--color-action-destructive-hover)]",
    "active:bg-[var(--color-action-destructive-hover)]",
    "disabled:bg-[var(--color-action-disabled-bg,#e2e8f0)] disabled:text-[var(--color-action-disabled-text,#94a3b8)] disabled:border-[var(--color-border-default)]",
  ].join(" "),
};

/**
 * Flat design-system Button matching Figma `04 — Components`
 * (`Button/Primary`, `Secondary`, `Tertiary`, `Danger`).
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  const isDisabled = Boolean(disabled || loading);

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        "inline-flex items-center justify-center gap-[8px] rounded-[4px] transition-colors select-none",
        "focus:outline-none focus-visible:[box-shadow:0_0_0_1px_#ffffff,0_0_0_3px_var(--color-focus-ring)]",
        "disabled:cursor-not-allowed",
        SIZE_CLASSES[size],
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
