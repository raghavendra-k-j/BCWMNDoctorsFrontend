"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/ui/components/input-group/input-group"
import { Field, FieldLabel, FieldError, FieldReqMark, FieldDescription } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"
import type { InputProps } from "@/ui/components/input/input"

export interface PhoneFieldProps extends Omit<InputProps, 'onChange' | 'value' | 'type'> {
    label: string
    required?: boolean
    field: InputValue<any>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    countryCode?: string
}

const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(({
    label,
    required,
    field,
    name,
    id,
    placeholder = "Enter phone number",
    description,
    className,
    countryCode = "+91",
    ...props
}, ref) => {
    // Format display value (remove country code for display if present)
    const formatDisplayValue = (value: string | null | undefined): string => {
        if (!value) return ""
        // Remove country code prefix for display if present
        if (value.startsWith(countryCode)) {
            return value.slice(countryCode.length)
        }
        return value
    }

    return (
        <Field className={cn("gap-1", className)}>
            <FieldLabel htmlFor={id}>
                {label}
                {required && <FieldReqMark />}
            </FieldLabel>
            <Observer>
                {() => (
                    <InputGroup>
                        <InputGroupAddon align="inline-start">
                            <InputGroupText>{countryCode}</InputGroupText>
                        </InputGroupAddon>

                        <InputGroupInput
                            ref={ref}
                            id={id}
                            type="tel"
                            name={name}
                            placeholder={placeholder}
                            value={formatDisplayValue(field.value)}
                            onChange={(e) => {
                                const displayValue = e.target.value
                                // Only allow digits
                                const sanitized = displayValue.replace(/\D/g, "")
                                if (sanitized !== displayValue) {
                                    e.target.value = sanitized
                                }
                                // Store just the mobile number digits
                                field.set(sanitized)
                            }}
                            {...props}
                        />
                    </InputGroup>
                )}
            </Observer>
            {description && <FieldDescription>{description}</FieldDescription>}
            <Observer>
                {() => field.error ? <FieldError errors={[{ message: field.error }]} /> : null}
            </Observer>
        </Field>
    )
})

PhoneField.displayName = "PhoneField"

export { PhoneField }
