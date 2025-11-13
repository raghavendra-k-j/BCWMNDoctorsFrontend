"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef } from "react"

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
      ...props
    },
    ref
  ) => {
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      field.set(e.target.value);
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
              onBlur={handleBlur}
              name={name}
              placeholder={placeholder}
              disabled={field.isDisabled}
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
    );
  }
);

TextareaFormField.displayName = "TextareaFormField";

export { TextareaFormField }

