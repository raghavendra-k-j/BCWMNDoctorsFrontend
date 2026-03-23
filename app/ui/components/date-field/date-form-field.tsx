"use client"

import React, { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { DateInput, type DateInputProps } from "@/ui/components/date-input/date-input"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"

export interface DateFormFieldProps extends Omit<DateInputProps, 'onDateChange' | 'value'> {
    label: string
    required?: boolean
    field: FieldState<Date | null>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    clearable?: boolean
    clearText?: string
}

const DateFormField = forwardRef<HTMLInputElement, DateFormFieldProps>(({
    label,
    required,
    field,
    name,
    id,
    placeholder,
    description,
    className,
    clearable,
    clearText = "Clear",
    ...props
}, ref) => {
    const handleChange = (value: Date | null) => {
        field.set(value);
    };

    const handleBlur = () => {
        field.touch();
    };

    return (
        <Field className={cn("gap-1", className)}>
            <div className="flex items-center justify-between">
                <FieldLabel htmlFor={id}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
                {clearable && (
                    <Observer>
                        {() => field.value ? (
                            <button
                                type="button"
                                onClick={() => field.set(null)}
                                className="text-xs text-primary hover:underline"
                            >
                                {clearText}
                            </button>
                        ) : null}
                    </Observer>
                )}
            </div>
            <Observer>
                {() => (
                    <DateInput
                        ref={ref}
                        id={id}
                        value={field.value}
                        onDateChange={handleChange}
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
    )
})

DateFormField.displayName = "DateFormField"

export { DateFormField }