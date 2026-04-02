"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import React, { forwardRef } from "react"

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
    const [showLimitWarning, setShowLimitWarning] = React.useState(false);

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
        (e.key.length === 1 || e.key === "Unidentified") &&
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
          {required && <FieldReqMark />}
        </FieldLabel>

        <Observer>
          {() => (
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
          )}
        </Observer>

        {showCharacterCount && maxLength && (
          <Observer>
            {() => (
              <div className="flex justify-end pr-2 -mt-0.5 leading-none">
                <span className="text-tiny text-muted-foreground tabular-nums">
                  {field.value?.length || 0}/{maxLength}
                </span>
              </div>
            )}
          </Observer>
        )}

        {description && <FieldDescription>{description}</FieldDescription>}

        <Observer>
          {() => {
            const error = field.errorMessage;
            const isAtLimitReached = showLimitWarning && maxLength && (field.value?.length || 0) >= maxLength;
            const displayError = error || (isAtLimitReached ? `Cannot exceed ${maxLength} Characters` : null);

            return displayError ? (
              <FieldError
                errors={[{ message: displayError }]}
                className={cn(
                  "text-sm leading-tight",
                  !error && isAtLimitReached ? "text-warning-500 " : ""
                )}
              />
            ) : null;
          }}
        </Observer>
      </Field>
    );
  }
);

TextareaFormField.displayName = "TextareaFormField";

export { TextareaFormField }

