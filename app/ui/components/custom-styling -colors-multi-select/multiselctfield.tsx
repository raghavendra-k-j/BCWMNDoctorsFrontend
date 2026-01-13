
"use client"

import {
    Field,
    FieldError,
    FieldLabel,
    FieldReqMark,
} from "@/ui/components/field/field"
import type { FieldState } from "@/ui/forms/field-state"
import { Observer } from "mobx-react-lite"
import { cn } from "@/ui/utils/cn"
import { MultiSelection } from "./multi-selection"
import { forwardRef } from "react"

export interface MultiSelectFormFieldProps {
    label: string
    required?: boolean
    field: FieldState<string[]>
    options: string[]
    placeholder?: string
    className?: string
    id?: string
    disabled?: boolean
    maxDisplay?: number
    onValueChange?: (value: string[]) => void
}

function MultiSelectFormFieldInner(
    {
        label,
        required,
        field,
        options,
        placeholder = "Select options...",
        className,
        id,
        disabled,
        maxDisplay,
        onValueChange,
    }: MultiSelectFormFieldProps,
    ref: React.ForwardedRef<HTMLButtonElement>
) {
    const handleChange = (value: string[]) => {
        field.set(value)
        onValueChange?.(value)
    }

    const handleBlur = () => {
        field.touch()
    }

    return (
        <Field className={cn("gap-1", className)}>
            <FieldLabel htmlFor={id}>
                {label}
                {required && <FieldReqMark />}
            </FieldLabel>

            <Observer>
                {() => (
                    <div onBlur={handleBlur}>
                        <MultiSelection
                            ref={ref}
                            options={options}
                            value={field.value || []}
                            onValueChange={handleChange}
                            placeholder={placeholder}
                            maxDisplay={maxDisplay}
                            className={disabled || field.isDisabled ? "opacity-60 pointer-events-none" : ""}
                        />
                    </div>
                )}
            </Observer>

            <Observer>
                {() =>
                    field.errorMessage ? (
                        <FieldError errors={[{ message: field.errorMessage }]} />
                    ) : null
                }
            </Observer>
        </Field>
    )
}

export const MultiSelectFormField = forwardRef(MultiSelectFormFieldInner)