"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Textarea, type TextareaProps } from "@/ui/components/textarea/textarea"
import { cn } from "@/ui/utils/cn"
import { forwardRef } from "react"
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form"

export interface TextAreaFormFieldProps<T extends FieldValues> extends Omit<TextareaProps, 'onChange' | 'value'> {
  label: string
  required?: boolean
  control: Control<T>
  name: Path<T>
  id?: string
  placeholder?: string
  description?: React.ReactNode
}

const TextAreaFormField = forwardRef<HTMLTextAreaElement, TextAreaFormFieldProps<any>>(({
  label,
  required,
  control,
  name,
  id,
  placeholder,
  description,
  className,
  ...props
}, ref) => {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { ref: fieldRef, ...field }, fieldState: { error } }) => (
        <Field className={cn("gap-1", className)}>
          <FieldLabel htmlFor={id}>
            {label}
            {required && <FieldReqMark />}
          </FieldLabel>
          <Textarea
            ref={ref || fieldRef}
            id={id}
            placeholder={placeholder}
            {...props}
            {...field}
          />
          {description && <FieldDescription>{description}</FieldDescription>}
          {error && <FieldError errors={[{ message: error.message }]} />}
        </Field>
      )}
    />
  )
})

TextAreaFormField.displayName = "TextAreaFormField"

export { TextAreaFormField }