"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { Checkbox } from "@/ui/components/checkbox/checkbox"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import { InputValue } from "@/ui/utils/input-value"

export interface CheckFieldProps {
    label: string
    required?: boolean
    field?: InputValue<boolean>
    value?: boolean
    onChange?: (value: boolean) => void
    name?: string
    id?: string
    className?: string
    disabled?: boolean
}

const CheckField = forwardRef<HTMLButtonElement, CheckFieldProps>(({
    label,
    required,
    field,
    value,
    onChange,
    name,
    id,
    className,
    disabled,
    ...props
}, ref) => {
    const handleChange = (checkedState: boolean | "indeterminate") => {
        const newValue = checkedState === true;
        if (field) {
            field.set(newValue);
        } else if (onChange) {
            onChange(newValue);
        }
    };

    return (
        <Field className={cn("gap-1", className)}>
            <div className="flex items-center space-x-2">
                <Observer>
                    {() => {
                        const checked = field ? field.value : (value ?? false);
                        return (
                            <Checkbox
                                ref={ref}
                                id={id}
                                checked={checked}
                                onCheckedChange={handleChange}
                                name={name}
                                disabled={disabled}
                                {...props}
                            />
                        )
                    }}
                </Observer>
                <FieldLabel htmlFor={id}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
            </div>
            {field && (
                <Observer>
                    {() => field.error ? <FieldError errors={[{ message: field.error }]} /> : null}
                </Observer>
            )}
        </Field>
    )
})

CheckField.displayName = "CheckField"

export { CheckField }