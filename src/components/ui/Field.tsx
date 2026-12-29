import { useId, type ReactNode } from "react";
import { FIELD_LABEL_TYPOGRAPHY, useFieldLanguage } from "./fieldStyles";

export type FieldSize = "responsive" | "sm" | "md" | "lg";

export interface FieldProps {
  id?: string;
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
  lang?: string;
}

export function Field({
  id,
  label,
  helpText,
  error,
  className = "",
  children,
  lang,
}: FieldProps) {
  const generatedId = useId();
  const isMyanmar = useFieldLanguage(lang);
  const labelTypography = isMyanmar
    ? FIELD_LABEL_TYPOGRAPHY.myanmar
    : FIELD_LABEL_TYPOGRAPHY.english;
  const fieldId = id ?? generatedId;
  const helpId = helpText && !error ? `${fieldId}-help` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;

  return (
    <div className={`flex min-w-0 flex-col gap-2 ${className}`}>
      {label ? (
        <label
          htmlFor={fieldId}
          className={`${labelTypography} text-[var(--color-text-primary)]`}
        >
          {label}
        </label>
      ) : null}
      {children}
      {error ? (
        <p
          id={errorId}
          className={`${labelTypography} text-[var(--color-action-destructive-default)]`}
        >
          {error}
        </p>
      ) : helpText ? (
        <p
          id={helpId}
          className={`${labelTypography} text-[var(--color-text-secondary)]`}
        >
          {helpText}
        </p>
      ) : null}
    </div>
  );
}

export default Field;
