"use client"

import { Field, FieldDescription, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { PhoneInput } from "@/ui/components/phone-input/phone-input"
import { cn } from "@/ui/utils/cn"
import { forwardRef } from "react"

export interface PhoneFormFieldDisabledProps {
    label: string | React.ReactNode
    required?: boolean
    value: string
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    defaultCountry?: string
    className?: string
    tooltip?: React.ReactNode
}

/**
 * Disabled version of PhoneFormField that displays a phone number without validation.
 * Used for showing masked/read-only phone numbers where validation errors should not be displayed.
 *
 * The value should be a masked phone number in the format "+91 636***3773"
 * This component will extract the phone number part (without country code) for the PhoneInput.
 */
const PhoneFormFieldDisabled = forwardRef<any, PhoneFormFieldDisabledProps>(({
    label,
    required,
    value,
    name,
    id,
    placeholder = "Enter phone number",
    description,
    className,
    defaultCountry = "IN",
    tooltip,
    ...props
}, ref) => {
    // Extract phone number from masked format (e.g., "+91 636***3773" -> "636***3773")
    const getPhoneNumberValue = () => {
        if (!value) return "";
        // Remove country code prefix if present (e.g., "+91 ", "+1 ")
        const cleaned = value.replace(/^\+\d+\s*/, "");
        return cleaned || value;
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
            <PhoneInput
                id={id}
                name={name}
                placeholder={placeholder}
                value={getPhoneNumberValue()}
                onChange={() => {}}
                onBlur={() => {}}
                defaultCountry={defaultCountry as any}
                disabled={true}
                {...props}
            />
            {description && <FieldDescription>{description}</FieldDescription>}
        </Field>
    )
})

PhoneFormFieldDisabled.displayName = "PhoneFormFieldDisabled"

export { PhoneFormFieldDisabled }
