export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger" | "onPrimary";
export type ButtonSize = "responsive" | "sm" | "md" | "lg";

export const BUTTON_BASE_CLASSES =
  "inline-flex items-center justify-center gap-1 rounded-[4px] transition-colors select-none";

export const BUTTON_ICON_CLASSES =
  "inline-flex shrink-0 items-center justify-center text-current [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0";

export const BUTTON_VARIANT_CLASSES: Record<ButtonVariant, string> = {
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
  onPrimary: [
    "bg-transparent text-[var(--color-action-primary-foreground)] border border-transparent",
    "hover:bg-white/15",
    "active:bg-white/15",
    "disabled:bg-transparent disabled:text-white/50 disabled:border-transparent",
  ].join(" "),
};

export function getButtonStateClasses(isDisabled: boolean, variant: ButtonVariant = "primary") {
  const focusRing =
    variant === "onPrimary"
      ? "focus-visible:[box-shadow:0_0_0_1px_var(--color-action-primary-hover),0_0_0_3px_var(--color-background-surface)]"
      : "focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]";
  const activeRing =
    variant === "onPrimary"
      ? "active:[box-shadow:0_0_0_1px_var(--color-action-primary-hover),0_0_0_3px_var(--color-background-surface)]"
      : "active:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]";
  return [
    "focus:outline-none",
    focusRing,
    !isDisabled && activeRing,
    "disabled:cursor-not-allowed",
  ]
    .filter(Boolean)
    .join(" ");
}
