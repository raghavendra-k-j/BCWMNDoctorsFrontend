"use client"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/ui/components/input-group/input-group"
import { forwardRef } from "react"

interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange' | 'onBlur' | 'disabled'> {
    value: string
    onChange: (value: string | undefined) => void
    onBlur?: () => void
    disabled?: boolean
    defaultCountry?: string
}

const countryCodes: Record<string, string> = {
    "IN": "91",
}

const PhoneInputComponent = forwardRef<HTMLInputElement, PhoneInputProps>(
    ({ value, onChange, onBlur, disabled, defaultCountry = "91", className, ...props }, ref) => {
        const code = countryCodes[defaultCountry] || defaultCountry

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            onChange(e.target.value)
        }

        return (
            <InputGroup className={className}>
                <InputGroupAddon>
                    <span
                        className="text-default text-(length:--input-font-size) font-medium">
                        +{code}
                    </span>
                </InputGroupAddon>
                <InputGroupInput
                    ref={ref}
                    type="tel"
                    value={value}
                    onChange={handleChange}
                    onBlur={onBlur}
                    disabled={disabled}
                    {...props}
                />
            </InputGroup>
        )
    }
)

PhoneInputComponent.displayName = "PhoneInput"

export { PhoneInputComponent as PhoneInput }

