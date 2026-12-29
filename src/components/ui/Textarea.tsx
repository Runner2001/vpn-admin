import { forwardRef, useId, type TextareaHTMLAttributes, type ReactNode } from "react";
import { Field, type FieldSize } from "./Field";
import {
  FIELD_BASE_CLASSES,
  FIELD_ERROR_CLASSES,
  FIELD_TEXTAREA_SIZE_CLASSES,
  FIELD_VALUE_TYPOGRAPHY,
  getFieldAriaProps,
  useFieldLanguage,
} from "./fieldStyles";

export interface TextareaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "size"> {
  label?: ReactNode;
  helpText?: ReactNode;
  error?: ReactNode;
  size?: FieldSize;
  containerClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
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
      <textarea
        {...props}
        ref={ref}
        id={fieldId}
        lang={lang}
        aria-describedby={ariaProps["aria-describedby"]}
        aria-invalid={ariaInvalid ?? ariaProps["aria-invalid"]}
        className={[
          FIELD_BASE_CLASSES,
          "resize-y",
          error ? FIELD_ERROR_CLASSES : "",
          FIELD_TEXTAREA_SIZE_CLASSES[size],
          valueTypography,
          className,
        ]
          .filter(Boolean)
          .join(" ")}
      />
    </Field>
  );
});

export default Textarea;
