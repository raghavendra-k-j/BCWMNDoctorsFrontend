"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { Input, type InputProps } from "@/ui/components/input/input"
import { Field, FieldLabel, FieldError, FieldReqMark, FieldDescription } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface TextFieldProps extends Omit<InputProps, 'onChange' | 'value'> {
  label: string
  required?: boolean
  field: InputValue<any>
  name?: string
  id?: string
  placeholder?: string
  description?: React.ReactNode
}

const TextField = forwardRef<HTMLInputElement, TextFieldProps>(({
  label,
  required,
  field,
  name,
  id,
  placeholder,
  description,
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
          <Input
            ref={ref}
            id={id}
            value={field.value}
            onChange={(e) => field.set(e.target.value)}
            name={name}
            placeholder={placeholder}
            autoComplete="off"
            {...props}
          />
        )}
      </Observer>
      {description && <FieldDescription>{description}</FieldDescription>}
      <Observer>
        {() => field.error ? <FieldError errors={[{ message: field.error }]} /> : null}
      </Observer>
    </Field>
  )
})

TextField.displayName = "TextField"

export { TextField }