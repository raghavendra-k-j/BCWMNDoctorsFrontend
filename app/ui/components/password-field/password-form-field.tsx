"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import { Input, type InputProps } from "@/ui/components/input/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/ui/components/tooltip"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Eye, EyeOff } from "lucide-react"
import { Observer } from "mobx-react-lite"
import { forwardRef, useState } from "react"
import { Button } from "@/ui/components/button"

export interface PasswordFormFieldProps extends Omit<InputProps, 'onChange' | 'value' | 'type'> {
    label: string
    required?: boolean
    field: FieldState<string>
    name?: string
    id?: string
    placeholder?: string
    description?: React.ReactNode
    tooltip?: React.ReactNode
    autoFocus?: boolean
}

const PasswordFormField = forwardRef<HTMLInputElement, PasswordFormFieldProps>(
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
            autoFocus,
            ...props
        },
        ref
    ) => {
        const [showPassword, setShowPassword] = useState(false)
        const [showLimitWarning, setShowLimitWarning] = useState(false);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            field.set(e.target.value);
            // Hide the warning if they're no longer at the limit
            if (props.maxLength && e.target.value.length < props.maxLength) {
                setShowLimitWarning(false);
            }
        };

        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            // If we're already at the limit and they try to type a normal character, trigger the warning
            if (
                props.maxLength &&
                e.currentTarget.value.length >= props.maxLength &&
                e.key.length === 1 &&
                !e.ctrlKey && !e.metaKey && !e.altKey
            ) {
                setShowLimitWarning(true);
            }
        };

        const handleBlur = () => {
            field.touch();
        };

        const togglePasswordVisibility = () => {
            setShowPassword(!showPassword)
        }

        return (
            <Field className={cn("gap-1", className)}>
                <FieldLabel htmlFor={id} tooltip={tooltip}>
                    {label}
                    {required && <FieldReqMark />}
                </FieldLabel>
                <div className="relative">
                    <Observer>
                        {() => (
                            <Input
                                ref={ref}
                                id={id}
                                type={showPassword ? "text" : "password"}
                                value={field.value}
                                onChange={handleChange}
                                onKeyDown={handleKeyDown}
                                onBlur={handleBlur}
                                name={name}
                                placeholder={placeholder}
                                disabled={field.isDisabled}
                                className="pr-10"
                                maxLength={props.maxLength}
                                autoFocus={autoFocus}
                                {...props}
                            />
                        )}
                    </Observer>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                                onClick={togglePasswordVisibility}
                                disabled={field.isDisabled}
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                )}
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            {showPassword ? "Hide password" : "Show password"}
                        </TooltipContent>
                    </Tooltip>
                </div>
                {description && <FieldDescription>{description}</FieldDescription>}
                <Observer>
                    {() => {
                        const error = field.errorMessage;
                        const displayError = error || (showLimitWarning && props.maxLength && field.value.length >= props.maxLength ? `Cannot exceed ${props.maxLength} Characters` : null);

                        return displayError ? (
                            <FieldError
                                errors={[{ message: displayError }]}
                                className={cn(!error && showLimitWarning ? "text-warning-500 " : "")}
                            />
                        ) : null;
                    }}
                </Observer>
            </Field>
        );
    }
);

PasswordFormField.displayName = "PasswordFormField";

export { PasswordFormField }