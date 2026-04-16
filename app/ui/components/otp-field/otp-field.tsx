"use client"

import { Field, FieldDescription, FieldError, FieldLabel, FieldReqMark } from "@/ui/components/field/field"
import type { FieldState } from "@/ui/forms/field-state"
import { cn } from "@/ui/utils/cn"
import { Observer } from "mobx-react-lite"
import { forwardRef, useCallback, useEffect, useRef } from "react"


//#region Types
export interface OtpFormFieldProps {
    label: string | React.ReactNode
    required?: boolean
    hideReqMark?: boolean
    field: FieldState<string>
    id?: string
    description?: React.ReactNode
    tooltip?: React.ReactNode
    className?: string
    /** Number of OTP digits. Default: 6 */
    maxLength?: number
    /** Show separator after this position (1-indexed). Default: middle of maxLength */
    separatorPosition?: number
    /** Auto-submit when all digits are entered */
    onComplete?: (otp: string) => void
}
//#endregion


//#region Separator
function Separator() {
    return (
        <div className="flex w-3 justify-center items-center">
            <div className="w-1.5 h-0.5 rounded-full bg-neutral-300" />
        </div>
    )
}
//#endregion


//#region OTP Form Field Component
const OtpFormField = forwardRef<HTMLInputElement, OtpFormFieldProps>(({
    label,
    required,
    hideReqMark,
    field,
    id,
    description,
    tooltip,
    className,
    maxLength = 6,
    separatorPosition,
    onComplete,
}, ref) => {
    // Default separator position is in the middle
    const sepPos = separatorPosition ?? Math.floor(maxLength / 2);

    // Track if we've auto-submitted to prevent multiple submissions on edit
    const hasAutoSubmitted = useRef(false);

    // Reset auto-submit flag when field is cleared externally
    useEffect(() => {
        if (!field.value) {
            hasAutoSubmitted.current = false;
        }
    }, [field.value]);

    // Create refs for each input
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

    // Get current OTP value as array
    const getDigits = useCallback(() => {
        const value = field.value ?? "";
        return value.split("").concat(Array(maxLength - value.length).fill(""));
    }, [field.value, maxLength]);

    // Update field value from digits array
    const updateValue = useCallback((digits: string[]) => {
        const newValue = digits.join("");
        field.set(newValue);
        
        if (newValue.length === 0) {
            hasAutoSubmitted.current = false;
        }

        if (newValue.length === maxLength && !hasAutoSubmitted.current && onComplete) {
            hasAutoSubmitted.current = true;
            onComplete(newValue);
        }
    }, [field, maxLength, onComplete]);

    // Handle input change
    const handleChange = useCallback((index: number, value: string) => {
        // Only allow single digit
        const digit = value.replace(/\D/g, "").slice(-1);
        const digits = getDigits();
        digits[index] = digit;
        updateValue(digits);

        // Move to next input if digit entered
        if (digit && index < maxLength - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    }, [getDigits, updateValue, maxLength]);

    // Handle keydown for navigation
    const handleKeyDown = useCallback((index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
        const digits = getDigits();

        switch (e.key) {
            case "Backspace":
                e.preventDefault();
                if (digits[index]) {
                    // Clear current digit
                    digits[index] = "";
                    updateValue(digits);
                } else if (index > 0) {
                    // Move to previous and clear it
                    inputRefs.current[index - 1]?.focus();
                    digits[index - 1] = "";
                    updateValue(digits);
                }
                break;
            case "ArrowLeft":
                e.preventDefault();
                if (index > 0) {
                    inputRefs.current[index - 1]?.focus();
                }
                break;
            case "ArrowRight":
                e.preventDefault();
                if (index < maxLength - 1) {
                    inputRefs.current[index + 1]?.focus();
                }
                break;
            case "Delete":
                e.preventDefault();
                digits[index] = "";
                updateValue(digits);
                break;
        }
    }, [getDigits, updateValue, maxLength]);

    // Handle paste
    const handlePaste = useCallback((e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, maxLength);
        if (pastedData) {
            const digits = pastedData.split("").concat(Array(maxLength - pastedData.length).fill(""));
            updateValue(digits);
            // Focus last filled input or last input
            const lastFilledIndex = Math.min(pastedData.length, maxLength) - 1;
            inputRefs.current[lastFilledIndex]?.focus();
        }
    }, [maxLength, updateValue]);

    // Handle focus - select content
    const handleFocus = useCallback((e: React.FocusEvent<HTMLInputElement>) => {
        e.target.select();
    }, []);

    // Handle blur on last input
    const handleBlur = useCallback(() => {
        field.touch();
    }, [field]);

    return (
        <Field className={cn("gap-1", className)}>
            {typeof label === "string" ? (
                <FieldLabel htmlFor={id} tooltip={tooltip}>
                    {label}
                    {required && !hideReqMark && <FieldReqMark />}
                </FieldLabel>
            ) : (
                label
            )}
            <Observer>
                {() => {
                    const digits = getDigits();
                    return (
                        <div className="flex items-center justify-center gap-1.5 @sm/authcard:gap-2">
                            {digits.map((digit, index) => (
                                <div key={index} className="flex items-center">
                                    <input
                                        ref={(el) => {
                                            inputRefs.current[index] = el;
                                            // Forward ref to first input
                                            if (index === 0 && ref) {
                                                if (typeof ref === "function") {
                                                    ref(el);
                                                } else {
                                                    ref.current = el;
                                                }
                                            }
                                        }}
                                        id={index === 0 ? id : undefined}
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={1}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        onPaste={handlePaste}
                                        onFocus={handleFocus}
                                        onBlur={index === maxLength - 1 ? handleBlur : undefined}
                                        disabled={field.isDisabled}
                                        className={cn(
                                            "size-10 @sm/authcard:size-11 text-center text-base @sm/authcard:text-lg font-semibold",
                                            "rounded-(--input-radius)",
                                            "border border-(--input-border-color)",
                                            "bg-(--input-bg)",
                                            "text-(--input-text-color)",
                                            "shadow-(--input-shadow)",
                                            "placeholder:text-(--input-placeholder-color) placeholder:[font-size:var(--input-placeholder-font-size)]",
                                            "focus:outline-none focus:ring-2",
                                            "focus:ring-(--input-ring-color)",
                                            "focus:ring-offset-(--input-ring-offset-color)",
                                            "disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-(--input-bg-disabled)",
                                            "transition-all duration-200",
                                        )}
                                    />
                                    {index === sepPos - 1 && index < digits.length - 1 && <Separator />}
                                </div>
                            ))}
                        </div>
                    );
                }}
            </Observer>
            {description && <FieldDescription>{description}</FieldDescription>}
            <Observer>
                {() =>
                    field.errorMessage ? (
                        <div className="flex justify-center">
                            <FieldError errors={[{ message: field.errorMessage }]} />
                        </div>
                    ) : null
                }
            </Observer>
        </Field>
    )
})

OtpFormField.displayName = "OtpFormField"

export { OtpFormField }
//#endregion
