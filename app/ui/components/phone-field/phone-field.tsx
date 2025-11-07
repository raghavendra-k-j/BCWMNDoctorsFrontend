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
    // Format display value (remove country code for display)
    const formatDisplayValue = (e164Value: string | null | undefined): string => {
        if (!e164Value) return ""
        // Remove country code prefix for display
        if (e164Value.startsWith(countryCode)) {
            return e164Value.slice(countryCode.length)
        }
        return e164Value
    }

    // Format to E.164 (add country code)
    const formatToE164 = (displayValue: string): string => {
        if (!displayValue) return ""
        // Remove any non-digit characters
        const digits = displayValue.replace(/\D/g, "")
        if (!digits) return ""
        // Add country code if not present
        return `${countryCode}${digits}`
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
                                // Convert to E.164 format before storing
                                const e164Value = formatToE164(sanitized)
                                field.set(e164Value)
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
