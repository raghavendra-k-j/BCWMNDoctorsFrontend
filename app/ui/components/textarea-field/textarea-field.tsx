"use client"

import { forwardRef } from "react"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import { Field, FieldLabel, FieldError } from "@/ui/components/field/field"

export interface TextAreaFieldProps extends Omit<TextareaProps, 'onChange'> {
  label: string
  required?: boolean
  value: string
  onChange: (value: string) => void
  errors?: Array<{ message?: string }> | string
}

const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(({
  label,
  required,
  value,
  onChange,
  errors,
  className,
  ...props
}, ref) => {
  const errorArray = typeof errors === 'string' ? [{ message: errors }] : errors

  return (
    <Field className={className}>
      <FieldLabel>
        {label}
        {required && <span className="text-destructive ml-1">*</span>}
      </FieldLabel>
      <Textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      <FieldError errors={errorArray} />
    </Field>
  )
})

TextAreaField.displayName = "TextAreaField"

export { TextAreaField }