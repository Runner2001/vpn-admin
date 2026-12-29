import { forwardRef, useId, type SelectHTMLAttributes, type ReactNode } from "react";
import { Field, type FieldSize } from "./Field";
import {
  FIELD_BASE_CLASSES,
  FIELD_ERROR_CLASSES,
  FIELD_INPUT_SIZE_CLASSES,
  FIELD_VALUE_TYPOGRAPHY,
  getFieldAriaProps,
  useFieldLanguage,
} from "./fieldStyles";

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "size"> {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: FieldSize;
  containerClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    id,
    label,
    helpText,
    error,
    size = "responsive",
    containerClassName,
    className = "",
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
    children,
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
  const valueTypography = isMyanmar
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
      <select
        {...props}
        ref={ref}
        id={fieldId}
        lang={lang}
        aria-describedby={ariaProps["aria-describedby"]}
        aria-invalid={ariaInvalid ?? ariaProps["aria-invalid"]}
        className={[
          FIELD_BASE_CLASSES,
          "[&::picker-icon]:mr-ds-2",
          error ? FIELD_ERROR_CLASSES : "",
          FIELD_INPUT_SIZE_CLASSES[size],
          valueTypography,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </select>
    </Field>
  );
});

export default Select;
