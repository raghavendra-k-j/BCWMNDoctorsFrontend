"use client"

import { forwardRef, type ReactNode } from "react"
import { Observer } from "mobx-react-lite"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface TextAreaFieldProps extends Omit<TextareaProps, 'onChange' | 'value'> {
  label: ReactNode
  required?: boolean
  field: InputValue<any>
  name?: string
  id?: string
  placeholder?: string
}

const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(({
  label,
  required,
  field,
  name,
  id,
  placeholder,
  className,
  ...props
}, ref) => {
  return (
    <Field className={cn("gap-1", className)}>
      <FieldLabel htmlFor={id}>
        {label}
        {required && <FieldReqMark />}
      </FieldLabel>
      <Observer>
        {() => (
          <Textarea
            ref={ref}
            id={id}
            value={field.value}
            onChange={(e) => field.set(e.target.value)}
            name={name}
            placeholder={placeholder}
            {...props}
          />
        )}
      </Observer>
      <Observer>
        {() => field.error ? <FieldError errors={[{ message: field.error }]} /> : null}
      </Observer>
    </Field>
  )
})

TextAreaField.displayName = "TextAreaField"

export { TextAreaField }