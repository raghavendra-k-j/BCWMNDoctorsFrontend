"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { PhoneInput } from "@/ui/components/phone-input/phone-input"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, useState } from "react"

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
    const [showLimitWarning, setShowLimitWarning] = useState(false);

    const handleChange = (value: string | undefined) => {
        const val = value || "";
        field.set(val);

        // Remove warning when below limit
        if (maxLength && val.length < maxLength) {
            setShowLimitWarning(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        // Simple logic for phone input keydown
        // If we are at the limit and typing something that is not a control key
        const input = e.currentTarget as HTMLInputElement;
        const value = input.value || "";

        if (
            maxLength &&
            value.length >= maxLength &&
            e.key.length === 1 &&
            !e.ctrlKey && !e.metaKey && !e.altKey
        ) {
            setShowLimitWarning(true);
        }
    };

    const handleBlur = () => {
        field.touch();
        // Maybe hide warning on blur? The user didn't specify, but usually warnings disappear.
        // But for now let's keep it visible if they are at the limit.
    };

    return (
        <Field className={cn("gap-1", className)}>
            <FieldLabel htmlFor={id} tooltip={tooltip}>
                {label}
                {maxLength && (
                    <span className="text-muted-foreground font-normal text-xs ml-1">
                        (Max char: {maxLength})
                    </span>
                )}
                {required && <FieldReqMark />}
            </FieldLabel>
            <Observer>
                {() => (
                    <PhoneInput
                        id={id}
                        name={name}
                        placeholder={placeholder}
                        value={field.value}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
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
                {() => {
                    const error = field.errorMessage;
                    const displayError = error || (showLimitWarning && maxLength ? `Maximum limit of ${maxLength} characters reached` : null);

                    return displayError ? (
                        <FieldError
                            errors={[{ message: displayError }]}
                            className={cn(!error && showLimitWarning ? "text-amber-600 " : "")}
                        />
                    ) : null;
                }}
            </Observer>
        </Field>
    )
})

PhoneFormField.displayName = "PhoneFormField"

export { PhoneFormField }