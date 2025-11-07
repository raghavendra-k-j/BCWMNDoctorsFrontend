"use client"

import React, { forwardRef } from "react"
import { DateInput, type DateInputProps } from "@/ui/components/date-input/date-input"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { Controller, type Control, type FieldValues, type Path, type RegisterOptions } from "react-hook-form"

export interface DateFormFieldProps<T extends FieldValues> extends Omit<DateInputProps, 'onDateChange' | 'value'> {
    label: string
    required?: boolean
    control: Control<T>
    name: Path<T>
    id?: string
    placeholder?: string
    description?: React.ReactNode
    rules?: RegisterOptions<T>
}

const DateFormField = forwardRef<HTMLInputElement, DateFormFieldProps<any>>(({
    label,
    required,
    control,
    name,
    id,
    placeholder,
    description,
    className,
    rules,
    ...props
}, ref) => {
    return (
        <Controller
            control={control}
            name={name}
            rules={rules}
            render={({ field: { ref: fieldRef, value, onChange, ...field }, fieldState: { error } }) => (
                <Field className={cn("gap-1", className)}>
                    <FieldLabel htmlFor={id}>
                        {label}
                        {required && <FieldReqMark />}
                    </FieldLabel>
                    <DateInput
                        ref={ref || fieldRef}
                        id={id}
                        value={value}
                        onDateChange={onChange}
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

DateFormField.displayName = "DateFormField"

export { DateFormField }