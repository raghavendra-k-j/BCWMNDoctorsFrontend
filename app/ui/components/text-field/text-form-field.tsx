"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Input, type InputProps } from "@/ui/components/input/input"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, type ReactNode, useState, useEffect } from "react"

export interface TextFormFieldProps extends Omit<InputProps, 'onChange' | 'value'> {
    label: ReactNode
    required?: boolean
    field: FieldState<string>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    tooltip?: React.ReactNode
    onValueChange?: (value: string) => void
}

const TextFormField = forwardRef<HTMLInputElement, TextFormFieldProps>(
    (
        {
            label,
            required,
            field,
            name,
            id,
            placeholder,
            description,
            tooltip,
            className,
            onValueChange,
            ...props
        },
        ref
    ) => {
        const [showLimitWarning, setShowLimitWarning] = useState(false);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const newValue = e.target.value;
            field.set(newValue);
            onValueChange?.(newValue);
            // Hide the warning if they're no longer at the limit
            if (props.maxLength && newValue.length < props.maxLength) {
                setShowLimitWarning(false);
            }
        };

        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            // If we're already at the limit and they try to type a normal character, trigger the warning
            if (
                props.maxLength &&
                e.currentTarget.value.length >= props.maxLength &&
                (e.key.length === 1 || e.key === "Unidentified") &&
                !e.ctrlKey && !e.metaKey && !e.altKey
            ) {
                setShowLimitWarning(true);
            }
        };

        const handleBlur = () => {
            field.touch();
        };

        return (
            <Field className={cn("gap-1", className)}>
                <FieldLabel htmlFor={id} tooltip={tooltip}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
                <Observer>
                    {() => (
                        <Input
                            ref={ref}
                            id={id}
                            value={field.value}
                            onChange={handleChange}
                            onKeyDown={handleKeyDown}
                            onBlur={handleBlur}
                            name={name}
                            placeholder={placeholder}
                            disabled={field.isDisabled}
                            maxLength={props.maxLength}
                            {...props}
                        />
                    )}
                </Observer>
                {description && <FieldDescription>{description}</FieldDescription>}
                <Observer>
                    {() => {
                        const error = field.errorMessage;
                        const warning = field.warning;
                        const displayError = error || (showLimitWarning && props.maxLength && field.value.length >= props.maxLength ? `Cannot exceed ${props.maxLength} Characters` : warning);
                        const isWarning = !error && (!!warning || showLimitWarning);

                        return displayError ? (
                            <FieldError
                                errors={[{ message: displayError }]}
                                className={cn(isWarning ? "text-warning-500" : "")}
                            />
                        ) : null;
                    }}
                </Observer>
            </Field>
        );
    }
);

TextFormField.displayName = "TextFormField";

export { TextFormField }

