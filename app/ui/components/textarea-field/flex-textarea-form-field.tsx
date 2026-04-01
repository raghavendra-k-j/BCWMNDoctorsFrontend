"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import type { InputFormatter } from "@/ui/input-formatters"
import { Observer } from "mobx-react-lite"
import React, { forwardRef, useState } from "react"
import { FlexTextarea, type FlexTextareaProps } from "./flex-textarea"

export interface FlexTextareaFormFieldProps extends Omit<FlexTextareaProps, 'onChange' | 'value' | 'disabled'> {
  label: string
  required?: boolean
  field: FieldState<string>
  name?: string
  id?: string
  placeholder?: string
  description?: React.ReactNode
  tooltip?: React.ReactNode
  className?: string
  minRows?: number
  maxRows?: number
  inputFormatters?: InputFormatter[]
  maxLength?: number
  showCharacterCount?: boolean
}

const FlexTextareaFormField = forwardRef<HTMLTextAreaElement, FlexTextareaFormFieldProps>(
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
      minRows = 2,
      maxRows,
      inputFormatters,
      maxLength,
      showCharacterCount,
      ...props
    },
    ref
  ) => {
    const [showLimitWarning, setShowLimitWarning] = useState(false)

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      field.set(e.target.value)
      if (maxLength && e.target.value.length < maxLength) {
        setShowLimitWarning(false)
      }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (
        maxLength &&
        e.currentTarget.value.length >= maxLength &&
        e.key.length === 1 &&
        !e.ctrlKey && !e.metaKey && !e.altKey
      ) {
        setShowLimitWarning(true)
      }
    }

    const handleBlur = () => {
      field.touch()
    }

    return (
      <Field className={cn("gap-1", className)}>
        <FieldLabel htmlFor={id} tooltip={tooltip}>
          {label}
          {required && <FieldReqMark />}
        </FieldLabel>
        <Observer>
          {() => (
            <FlexTextarea
              ref={ref}
              id={id}
              value={field.value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              onBlur={handleBlur}
              name={name}
              placeholder={placeholder}
              disabled={field.isDisabled}
              minRows={minRows}
              maxRows={maxRows}
              inputFormatters={inputFormatters}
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
            const error = field.errorMessage
            const isAtLimitReached = showLimitWarning && maxLength && (field.value?.length || 0) >= maxLength
            const displayError = error || (isAtLimitReached ? `Maximum limit of ${maxLength} characters reached` : null)

            return displayError ? (
              <FieldError
                errors={[{ message: displayError }]}
                className={cn(
                  "text-sm leading-tight",
                  !error && isAtLimitReached ? "text-warning-500 " : ""
                )}
              />
            ) : null
          }}
        </Observer>
      </Field>
    )
  }
)

FlexTextareaFormField.displayName = "FlexTextareaFormField"

export { FlexTextareaFormField }
