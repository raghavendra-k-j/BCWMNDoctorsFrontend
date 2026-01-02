import { formatInputDateString, parseInputDateString } from "@/core/utils/date-input-format";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { cn } from "@/ui/utils/cn";
import { Calendar } from "lucide-react";
import * as React from "react";

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
    ({ onDateChange, onBlur, className, value, placeholder, disabled, ...props }, ref) => {
        const inputRef = React.useRef<HTMLInputElement>(null);
        const isFocusedRef = React.useRef(false);
        
        // Track the raw input string locally to allow free typing without reset
        const [inputValue, setInputValue] = React.useState(() => formatInputDateString(value ?? null));

        // Sync local state when parent value changes externally (e.g., form reset, picker selection)
        // Skip syncing if the input is focused (user is typing)
        React.useEffect(() => {
            if (!isFocusedRef.current) {
                setInputValue(formatInputDateString(value ?? null));
            }
        }, [value]);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const dateStr = e.target.value;
            setInputValue(dateStr);

            // Only propagate to parent when input is empty or parses to valid date
            if (!dateStr.trim()) {
                onDateChange?.(null);
                return;
            }

            const date = parseInputDateString(dateStr);
            if (date) {
                onDateChange?.(date);
            }
        };

        const handleFocus = () => {
            isFocusedRef.current = true;
        };

        const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
            isFocusedRef.current = false;
            // Sync with parent value on blur to ensure consistency
            setInputValue(formatInputDateString(value ?? null));
            // Call external onBlur handler if provided
            onBlur?.(e);
        };

        const openPicker = () => {
            inputRef.current?.showPicker();
        };

        return (
            <InputGroup className={cn(className, "custom-date-picker")}>
                <InputGroupInput
                    {...props}
                    ref={(el) => {
                        inputRef.current = el;
                        if (typeof ref === 'function') ref(el);
                        else if (ref) ref.current = el;
                    }}
                    type="date"
                    value={inputValue}
                    onChange={handleChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    onPointerDownCapture={(e) => e.stopPropagation()}
                    onClickCapture={(e) => e.stopPropagation()}
                    disabled={disabled}
                />
                <InputGroupButton onClick={openPicker}>
                    <Calendar />
                </InputGroupButton>
            </InputGroup>
        );
    }
);

DateInput.displayName = "DateInput";
