"use client"

import React, { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { DateInput, type DateInputProps } from "@/ui/components/date-input/date-input"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface DateFieldProps extends Omit<DateInputProps, 'onDateChange' | 'value'> {
    label: string
    required?: boolean
    field: InputValue<Date | null>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
}

const DateField = forwardRef<HTMLInputElement, DateFieldProps>(({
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
                    <DateInput
                        ref={ref}
                        id={id}
                        value={field.value}
                        onDateChange={(value) => field.set(value)}
                        name={name}
                        placeholder={placeholder}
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

DateField.displayName = "DateField"

export { DateField }