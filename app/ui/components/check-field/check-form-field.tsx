"use client"

import { forwardRef } from "react"
import { Observer } from "mobx-react-lite"
import { Checkbox } from "@/ui/components/checkbox/checkbox"
import { Field, FieldLabel, FieldError, FieldReqMark } from "@/ui/components/field/field"
import { cn } from "@/ui/utils/cn"
import type { FieldState } from "@/ui/forms/field-state"

export interface CheckFormFieldProps {
    label: string
    required?: boolean
    field: FieldState<boolean>
    name?: string
    id?: string
    className?: string
    inline?: boolean  // NEW: Skip Field wrapper for inline usage
}

const CheckFormField = forwardRef<HTMLButtonElement, CheckFormFieldProps>(({
    label,
    required,
    field,
    name,
    id,
    className,
    inline = false,  // NEW: Default to false for backward compatibility
    ...props
}, ref) => {
    const handleChange = (checkedState: boolean | "indeterminate") => {
        const newValue = checkedState === true;
        field.set(newValue);
        field.touch();
    };

    // NEW: Inline mode - render without Field wrapper
    if (inline) {
        return (
            <label className={cn("flex items-center gap-2 cursor-pointer", className)}>
                <Observer>
                    {() => (
                        <Checkbox
                            ref={ref}
                            id={id}
                            checked={field.value}
                            onCheckedChange={handleChange}
                            name={name}
                            disabled={field.isDisabled}
                            {...props}
                        />
                    )}
                </Observer>
                <span className="text-sm text-gray-700">
                    {label}
                    {required && <span className="text-red-500 ml-0.5">*</span>}
                </span>
            </label>
        );
    }

    // Original: with Field wrapper and error handling
    return (
        <Field className={cn("gap-1", className)}>
            <div className="flex items-center space-x-2">
                <Observer>
                    {() => (
                        <Checkbox
                            ref={ref}
                            id={id}
                            checked={field.value}
                            onCheckedChange={handleChange}
                            name={name}
                            disabled={field.isDisabled}
                            {...props}
                        />
                    )}
                </Observer>
                <FieldLabel htmlFor={id}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
            </div>
            <Observer>
                {() => field.errorMessage ? <FieldError errors={[{ message: field.errorMessage }]} /> : null}
            </Observer>
        </Field>
    )
})

CheckFormField.displayName = "CheckFormField"

export { CheckFormField }