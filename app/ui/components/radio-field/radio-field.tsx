"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { RadioGroupItem } from "@/ui/components/radio/radio-group"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface RadioFieldProps extends Omit<React.ComponentProps<typeof RadioGroupItem>, 'checked'> {
    label: string
    required?: boolean
    id?: string
    className?: string
    disabled?: boolean
}

const RadioField = forwardRef<HTMLButtonElement, RadioFieldProps>(({
    label,
    required,
    id,
    className,
    disabled,
    ...props
}, ref) => {
    return (
        <Field className={cn("gap-1", className)}>
            <div className="flex items-center space-x-2">
                <RadioGroupItem
                    ref={ref}
                    id={id}
                    disabled={disabled}
                    {...props}
                />
                <FieldLabel htmlFor={id}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
            </div>
        </Field>
    )
})

RadioField.displayName = "RadioField"

export { RadioField }