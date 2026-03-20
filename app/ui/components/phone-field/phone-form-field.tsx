"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { PhoneInput } from "@/ui/components/phone-input/phone-input"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef } from "react"

export interface PhoneFormFieldProps {
    label: string | React.ReactNode
    required?: boolean
    field: FieldState<string>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    defaultCountry?: string
    className?: string
    tooltip?: React.ReactNode
    disabled?: boolean
    maxLength?: number
}

const PhoneFormField = forwardRef<any, PhoneFormFieldProps>(({
    label,
    required,
    field,
    name,
    id,
    placeholder = "Enter phone number",
    description,
    className,
    defaultCountry = "IN",
    tooltip,
    disabled,
    maxLength = 10,
    ...props
}, ref) => {
    const handleChange = (value: string | undefined) => {
        field.set(value || "");
    };

    const handleBlur = () => {
        field.touch();
    };

    return (
        <Field className={cn("gap-1", className)}>
            {typeof label === "string" ? (
                <FieldLabel htmlFor={id} tooltip={tooltip}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
            ) : (
                label
            )}
            <Observer>
                {() => (
                    <PhoneInput
                        id={id}
                        name={name}
                        placeholder={placeholder}
                        value={field.value}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        defaultCountry={defaultCountry as any}
                        disabled={disabled || field.isDisabled}
                        maxLength={maxLength}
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

PhoneFormField.displayName = "PhoneFormField"

export { PhoneFormField }