import type React from "react";
import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { Check, Minus } from "lucide-react";
import { typographyClass } from "../../i18n/typography";
import { useTranslation } from "../../i18n/useTranslation";

export interface CheckboxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "type" | "checked" | "defaultChecked" | "onChange" | "size"
  > {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  label?: ReactNode;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  containerClassName?: string;
  labelClassName?: string;
}

/**
 * Design-system Checkbox matching Figma `04 — Components` (`Checkbox`, 12 variants).
 *
 * A native checkbox input styled with a 16px box, 4px radius, and generated
 * semantic state tokens. Supports unchecked, checked, and indeterminate states
 * with hover, keyboard focus, and disabled treatments. The optional label is
 * associated with the input; without a label, pass `aria-label` or
 * `aria-labelledby`.
 */
export function Checkbox({
  checked,
  defaultChecked,
  indeterminate = false,
  label,
  onChange,
  disabled,
  id,
  className = "",
  containerClassName = "",
  labelClassName = "",
  ...inputProps
}: CheckboxProps) {
  const { language } = useTranslation();
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isControlled = checked !== undefined;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(Boolean(defaultChecked));
  const isChecked = isControlled ? Boolean(checked) : uncontrolledChecked;
  const isDisabled = Boolean(disabled);
  const showMark = indeterminate || isChecked;

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    if (!isControlled) {
      setUncontrolledChecked(event.target.checked);
    }
    onChange?.(event);
  }

  const boxClasses = [
    "h-[var(--size-icon-xs)] w-[var(--size-icon-xs)] shrink-0 appearance-none rounded-ds-4 border border-ds-1 outline-none transition-colors",
    "disabled:cursor-not-allowed",
    isDisabled
      ? "border-[var(--color-border-default)] bg-[var(--color-background-disabled)]"
      : isChecked || indeterminate
        ? "border-[var(--color-action-primary-default)] bg-[var(--color-action-primary-default)]"
        : "border-[var(--color-border-strong)] bg-[var(--color-background-surface)] hover:border-[var(--color-text-secondary)]",
    "focus-visible:[box-shadow:0_0_0_1px_var(--color-background-surface),0_0_0_3px_var(--color-focus-ring)]",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const markClasses = [
    "pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2",
    isDisabled
      ? "text-[var(--color-text-disabled)]"
      : "text-[var(--color-action-primary-foreground)]",
  ].join(" ");

  const content = (
    <>
      <span className="relative inline-flex h-[var(--size-icon-xs)] w-[var(--size-icon-xs)] shrink-0 items-center justify-center">
        <input
          {...inputProps}
          ref={inputRef}
          id={inputId}
          type="checkbox"
          checked={isControlled ? isChecked : undefined}
          defaultChecked={isControlled ? undefined : defaultChecked}
          disabled={disabled}
          onChange={handleChange}
          aria-checked={indeterminate ? "mixed" : undefined}
          className={boxClasses}
        />
        {showMark ? (
          <span aria-hidden="true" className={markClasses}>
            {indeterminate ? (
              <Minus size={12} strokeWidth={2.5} />
            ) : (
              <Check size={12} strokeWidth={2.5} />
            )}
          </span>
        ) : null}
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

export default Checkbox;
