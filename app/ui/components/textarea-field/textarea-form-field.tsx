"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, useState } from "react"

export interface TextareaFormFieldProps extends Omit<TextareaProps, 'onChange' | 'value'> {
  label: string
  required?: boolean
  field: FieldState<string>
  name?: string
  id?: string
  placeholder?: string
  description?: React.ReactNode
  tooltip?: React.ReactNode
  className?: string
  showCharacterCount?: boolean
}

const TextareaFormField = forwardRef<HTMLTextAreaElement, TextareaFormFieldProps>(
  (
    {
      label,
      required,
      field,
      name,
      id,
      placeholder,
      description,
      tooltip,
      className,
      showCharacterCount,
      maxLength,
      ...props
    },
    ref
  ) => {
    const [showLimitWarning, setShowLimitWarning] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      field.set(e.target.value);
      if (maxLength && e.target.value.length < maxLength) {
        setShowLimitWarning(false);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        maxLength &&
        e.currentTarget.value.length >= maxLength &&
        e.key.length === 1 &&
        !e.ctrlKey && !e.metaKey && !e.altKey
      ) {
        setShowLimitWarning(true);
      }
    };

    const handleBlur = () => {
      field.touch();
    };

    return (
      <Field className={cn("gap-1", className)}>
        <FieldLabel htmlFor={id} tooltip={tooltip}>
          {label}
          {maxLength && (
            <span className="text-muted-foreground font-normal text-xs ml-1">
              (Max char: {maxLength})
            </span>
          )}
          {required && <FieldReqMark />}
        </FieldLabel>
        <Observer>
          {() => {
            const error = field.errorMessage;
            const displayError = error || (showLimitWarning && maxLength ? `Maximum limit of ${maxLength} characters reached` : null);

            return (
              <div className="relative flex flex-col">
                <Textarea
                  ref={ref}
                  id={id}
                  value={field.value}
                  onChange={handleChange}
                  onKeyDown={handleKeyDown}
                  onBlur={handleBlur}
                  name={name}
                  placeholder={placeholder}
                  disabled={field.isDisabled}
                  maxLength={maxLength}
                  {...props}
                />

                <div className="flex flex-col gap-1 mt-0.5">
                  {(showCharacterCount && maxLength) && (
                    <div className="flex justify-end pr-1 leading-none">
                      <span className="text-tiny text-muted-foreground tabular-nums">
                        {field.value?.length || 0}/{maxLength}
                      </span>
                    </div>
                  )}

                  {displayError && (
                    <FieldError
                      errors={[{ message: displayError }]}
                      className={cn(
                        "text-sm leading-tight",
                        !error && showLimitWarning ? "text-amber-600 " : ""
                      )}
                    />
                  )}
                </div>
              </div>
            );
          }}
        </Observer>
        {description && <FieldDescription>{description}</FieldDescription>}
      </Field>
    );
  }
);

TextareaFormField.displayName = "TextareaFormField";

export { TextareaFormField }

