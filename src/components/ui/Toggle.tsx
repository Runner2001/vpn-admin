import type React from "react";
import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";

export interface ToggleProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "role" | "checked" | "defaultChecked" | "onChange" | "size"
  > {
  checked?: boolean;
  defaultChecked?: boolean;
  label?: ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  containerClassName?: string;
  labelClassName?: string;
}

/**
 * Design-system Toggle matching Figma `04 — Components` (`Toggle`, 8 variants).
 *
 * Uses a native checkbox input with `role="switch"`, a 40×24px track, and a
 * 20px knob. Supports off/on states with hover, keyboard focus, and disabled
 * treatments. The optional label is associated with the switch; without a
 * label, pass `aria-label` or `aria-labelledby`.
 */
export function Toggle({
  checked,
  defaultChecked,
  label,
  onChange,
  disabled,
  id,
  className = "",
  containerClassName = "",
  labelClassName = "",
  ...inputProps
}: ToggleProps) {
  const { language } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(Boolean(defaultChecked));
  const isChecked = isControlled ? Boolean(checked) : uncontrolledChecked;
  const isDisabled = Boolean(disabled);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  }

  const trackClasses = [
    "pointer-events-none flex h-[var(--space-6)] w-[var(--space-10)] items-center rounded-ds-full p-[2px] transition-colors",
    "peer-focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
    isDisabled
      ? "bg-[var(--color-background-disabled)]"
      : isChecked
        ? "bg-[var(--color-action-primary-default)] group-hover:bg-[var(--color-action-primary-hover)]"
        : "bg-[var(--color-border-strong)] group-hover:bg-[var(--color-text-secondary)]",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const knobClasses = [
    "h-[var(--space-5)] w-[var(--space-5)] rounded-ds-full transition-transform duration-150",
    isDisabled
      ? "bg-[var(--color-border-strong)]"
      : "bg-[var(--color-background-surface)]",
    isChecked ? "translate-x-[16px]" : "translate-x-0",
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span className="group relative inline-flex h-[var(--space-6)] w-[var(--space-10)] shrink-0 items-center">
        <input
          {...inputProps}
          id={inputId}
          type="checkbox"
          role="switch"
          checked={isControlled ? isChecked : undefined}
          defaultChecked={isControlled ? undefined : defaultChecked}
          disabled={disabled}
          onChange={handleChange}
          aria-checked={isChecked}
          className={[
            "peer absolute inset-0 z-10 h-full w-full cursor-pointer appearance-none opacity-0 outline-none disabled:cursor-not-allowed",
            "focus-visible:[box-shadow:none]",
          ].join(" ")}
        />
        <span aria-hidden="true" className={trackClasses}>
          <span className={knobClasses} />
        </span>
      </span>
      {label !== undefined && label !== null ? (
        <span
          className={[
            typographyClass(language, "bodySmall"),
            "select-none",
            isDisabled ? "text-[var(--color-text-disabled)]" : "text-[var(--color-text-primary)]",
            labelClassName,
          ]
            .filter(Boolean)
            .join(" ")}
        >
          {label}
        </span>
      ) : null}
    </>
  );

  const containerClasses = [
    "inline-flex items-center gap-ds-2 align-middle",
    isDisabled ? "cursor-not-allowed" : "cursor-pointer",
    containerClassName,
  ]
    .filter(Boolean)
    .join(" ");

  if (label === undefined || label === null) {
    return <span className={containerClasses}>{content}</span>;
  }

  return (
    <label htmlFor={inputId} className={containerClasses}>
      {content}
    </label>
  );
}

export default Toggle;
