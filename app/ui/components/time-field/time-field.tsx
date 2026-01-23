"use client"

import * as React from "react"
import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { TimeInput, type TimeInputProps } from "@/ui/components/time-input/time-input"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"
import { TimeValue } from "@/domain/common/models/time-value"

export interface TimeFieldProps extends Omit<TimeInputProps, 'onTimeChange' | 'value'> {
    label: React.ReactNode
    required?: boolean
    field: InputValue<TimeValue | null>
    name?: string
    id?: string
    placeholder?: string
}

const TimeField = forwardRef<HTMLInputElement, TimeFieldProps>(({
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
                    <TimeInput
                        ref={ref}
                        id={id}
                        name={name}
                        value={field.value}
                        onTimeChange={(time) => {
                            if (time === null) {
                                field.set(null);
                            }
                            else {
                                const timeValue = new TimeValue(time.hours, time.minutes);
                                field.set(timeValue);
                            }
                        }}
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

TimeField.displayName = "TimeField"

export { TimeField }