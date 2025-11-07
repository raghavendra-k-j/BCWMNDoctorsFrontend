"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/ui/components/input-group/input-group"
import { cn } from "@/ui/utils/cn"
import { forwardRef } from "react"
import { Controller, type Control, type FieldValues, type Path, type RegisterOptions } from "react-hook-form"
import type { InputProps } from "@/ui/components/input/input"

export interface PhoneFormFieldProps<T extends FieldValues> extends Omit<InputProps, 'onChange' | 'value' | 'type'> {
    label: string
    required?: boolean
    control: Control<T>
    name: Path<T>
    id?: string
    placeholder?: string
    description?: React.ReactNode
    countryCode?: string
    rules?: RegisterOptions<T>
}

const PhoneFormField = forwardRef<HTMLInputElement, PhoneFormFieldProps<any>>(({
    label,
    required,
    control,
    name,
    id,
    placeholder = "Enter phone number",
    description,
    className,
    countryCode = "+91",
    rules,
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
                    
                    <InputGroup>
                        <InputGroupAddon align="inline-start">
                            <InputGroupText>{countryCode}</InputGroupText>
                        </InputGroupAddon>
                        
                        <InputGroupInput
                            ref={ref || fieldRef}
                            id={id}
                            type="tel"
                            placeholder={placeholder}
                            value={formatDisplayValue(value)}
                            onChange={(e) => {
                                const displayValue = e.target.value
                                // Only allow digits
                                const sanitized = displayValue.replace(/\D/g, "")
                                if (sanitized !== displayValue) {
                                    e.target.value = sanitized
                                }
                                // Convert to E.164 format before storing
                                const e164Value = formatToE164(sanitized)
                                onChange(e164Value)
                            }}
                            {...props}
                            {...field}
                        />
                    </InputGroup>
                    
                    {description && <FieldDescription>{description}</FieldDescription>}
                    {error && <FieldError errors={[{ message: error.message }]} />}
                </Field>
            )}
        />
    )
})

PhoneFormField.displayName = "PhoneFormField"

export { PhoneFormField }
