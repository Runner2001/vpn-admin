import type React from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import {
  BUTTON_BASE_CLASSES,
  BUTTON_ICON_CLASSES,
  BUTTON_VARIANT_CLASSES,
  getButtonStateClasses,
  type ButtonSize,
  type ButtonVariant,
} from "./buttonStyles";

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  icon: React.ReactNode;
  "aria-label": string;
  dropdown?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const SIZE_CLASSES: Record<
  ButtonSize,
  { height: string; width: string; pl: string; pr: string; prWithDropdown: string }
> = {
  responsive: {
    height: "h-12 min-[600px]:h-10 min-[1200px]:h-8",
    width: "w-12 min-[600px]:w-10 min-[1200px]:w-8",
    pl: "pl-4 min-[600px]:pl-3 min-[1200px]:pl-2",
    pr: "pr-4 min-[600px]:pr-3 min-[1200px]:pr-2",
    prWithDropdown: "pr-3 min-[600px]:pr-2 min-[1200px]:pr-1",
  },
  sm: { height: "h-8", width: "w-8", pl: "pl-2", pr: "pr-2", prWithDropdown: "pr-1" },
  md: { height: "h-10", width: "w-10", pl: "pl-3", pr: "pr-3", prWithDropdown: "pr-2" },
  lg: { height: "h-12", width: "w-12", pl: "pl-4", pr: "pr-4", prWithDropdown: "pr-3" },
};

function IconButtonIcon({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className={BUTTON_ICON_CLASSES}>
      {children}
    </span>
  );
}

/**
 * Icon-only design-system button sharing `Button` variant and state styles.
 *
 * Without `dropdown` the button is an exact square for each size. With
 * `dropdown`, a trailing chevron-down icon is added and the right padding is
 * reduced. The default `responsive` size uses lg below 600px, md at
 * 600–1199px, and sm at 1200px and above; `sm`, `md`, and `lg` are fixed-size
 * overrides. Loading replaces the main icon with a spinner while preserving
 * any dropdown chevron.
 */
export function IconButton({
  variant = "primary",
  size = "responsive",
  dropdown = false,
  loading = false,
  icon,
  disabled,
  type = "button",
  className = "",
  ...props
}: IconButtonProps) {
  const isDisabled = Boolean(disabled || loading);
  const sizeClasses = SIZE_CLASSES[size];
  const resolvedIcon = loading ? (
    <Loader2 size={16} className="animate-spin" aria-hidden="true" />
  ) : (
    icon
  );

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={[
        BUTTON_BASE_CLASSES,
        getButtonStateClasses(isDisabled),
        sizeClasses.height,
        dropdown ? sizeClasses.pl : sizeClasses.width,
        dropdown ? sizeClasses.prWithDropdown : `${sizeClasses.pl} ${sizeClasses.pr}`,
        BUTTON_VARIANT_CLASSES[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      <IconButtonIcon>{resolvedIcon}</IconButtonIcon>
      {dropdown ? (
        <IconButtonIcon>
          <ChevronDown size={16} aria-hidden="true" />
        </IconButtonIcon>
      ) : null}
    </button>
  );
}
