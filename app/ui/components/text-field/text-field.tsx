"use client"

import { forwardRef } from "react"
import { Input, type InputProps } from "@/ui/components/input/input"
import { Field, FieldLabel, FieldError } from "@/ui/components/field/field"

export interface TextFieldProps extends Omit<InputProps, 'onChange'> {
  label: string
  required?: boolean
  value: string
  onChange: (value: string) => void
  errors?: Array<{ message?: string }> | string
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(({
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
      <Input
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...props}
      />
      <FieldError errors={errorArray} />
    </Field>
  )
})

TextField.displayName = "TextField"

export { TextField }