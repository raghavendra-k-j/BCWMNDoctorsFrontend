"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import type { InputFormatter } from "@/ui/input-formatters"
import { Observer } from "mobx-react-lite"
import { forwardRef } from "react"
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
      ...props
    },
    ref
  ) => {
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      field.set(e.target.value)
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
              onBlur={handleBlur}
              name={name}
              placeholder={placeholder}
              disabled={field.isDisabled}
              minRows={minRows}
              maxRows={maxRows}
              inputFormatters={inputFormatters}
              {...props}
            />
          )}
        </Observer>
        {description && <FieldDescription>{description}</FieldDescription>}
        <Observer>
          {() =>
            field.errorMessage ? (
              <FieldError errors={[{ message: field.errorMessage }]} />
            ) : null
          }
        </Observer>
      </Field>
    )
  }
)

FlexTextareaFormField.displayName = "FlexTextareaFormField"

export { FlexTextareaFormField }
