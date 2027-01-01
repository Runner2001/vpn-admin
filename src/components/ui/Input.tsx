import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from "react";
import { Field, type FieldSize } from "./Field";
import {
  FIELD_BASE_CLASSES,
  FIELD_ERROR_CLASSES,
  FIELD_HEADER_SEARCH_CLASSES,
  FIELD_INPUT_SIZE_CLASSES,
  FIELD_VALUE_TYPOGRAPHY,
  getFieldAriaProps,
  useFieldLanguage,
} from "./fieldStyles";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: FieldSize;
  variant?: "default" | "header";
  containerClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    id,
    label,
    helpText,
    error,
    size = "responsive",
    variant = "default",
    containerClassName,
    className = "",
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    lang,
    ...props
  },
  ref,
) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const helpId = helpText && !error ? `${fieldId}-help` : undefined;
  const errorId = error ? `${fieldId}-error` : undefined;
  const ariaProps = getFieldAriaProps(ariaDescribedBy, helpId, errorId);
  const isMyanmar = useFieldLanguage(lang);
  const valueTypography =
    variant === "header"
      ? isMyanmar
        ? FIELD_VALUE_TYPOGRAPHY.sm.myanmar
        : FIELD_VALUE_TYPOGRAPHY.sm.english
      : isMyanmar
        ? FIELD_VALUE_TYPOGRAPHY[size].myanmar
        : FIELD_VALUE_TYPOGRAPHY[size].english;

  return (
    <Field
      id={fieldId}
      label={label}
      helpText={helpText}
      error={error}
      className={containerClassName}
      lang={lang}
    >
      <input
        {...props}
        ref={ref}
        id={fieldId}
        lang={lang}
        aria-describedby={ariaProps["aria-describedby"]}
        aria-invalid={ariaInvalid ?? ariaProps["aria-invalid"]}
        className={[
          variant === "header" ? FIELD_HEADER_SEARCH_CLASSES : FIELD_BASE_CLASSES,
          error ? FIELD_ERROR_CLASSES : "",
          FIELD_INPUT_SIZE_CLASSES[size],
          valueTypography,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
    </Field>
  );
});

export default Input;
