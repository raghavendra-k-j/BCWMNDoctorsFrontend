"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Input, type InputProps } from "@/ui/components/input/input"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, type ReactNode } from "react"

export interface TextFormFieldProps extends Omit<InputProps, 'onChange' | 'value'> {
    label: ReactNode
    required?: boolean
    field: FieldState<string>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    tooltip?: React.ReactNode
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
            ...props
        },
        ref
    ) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            field.set(e.target.value);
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
                            onBlur={handleBlur}
                            name={name}
                            placeholder={placeholder}
                            disabled={field.isDisabled}
                            {...props}
                        />
                    )}
                </Observer>
                {description && <FieldDescription>{description}</FieldDescription>}
                <Observer>
                    {() =>
                        field.errorMessage ? (
                            <FieldError errors={[{ message: field.errorMessage }]} />
                        ) : null
                    }
                </Observer>
            </Field>
        );
    }
);

TextFormField.displayName = "TextFormField";

export { TextFormField }

