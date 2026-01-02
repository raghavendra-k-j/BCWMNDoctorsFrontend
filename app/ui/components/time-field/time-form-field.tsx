"use client"

import React, { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { TimeInput, type TimeInputProps } from "@/ui/components/time-input/time-input"
import { Field, FieldLabel, FieldError, FieldDescription, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"
import type { TimeValue } from "@/core/utils/date-input-format"

export interface TimeFormFieldProps extends Omit<TimeInputProps, 'onTimeChange' | 'value'> {
    label: string
    required?: boolean
    field: FieldState<TimeValue | null>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
}

const TimeFormField = forwardRef<HTMLInputElement, TimeFormFieldProps>(({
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
    const handleChange = (value: TimeValue | null) => {
        field.set(value);
    };

    const handleBlur = () => {
        field.touch();
    };

    return (
        <Field className={cn("gap-1", className)}>
            <FieldLabel htmlFor={id}>
                {label}
                {required && <FieldReqMark />}
            </FieldLabel>
            <Observer>
                {() => (
                    <TimeInput
                        ref={ref}
                        id={id}
                        value={field.value}
                        onTimeChange={handleChange}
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

TimeFormField.displayName = "TimeFormField"

export { TimeFormField }
