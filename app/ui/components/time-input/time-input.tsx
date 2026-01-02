import { formatInputTimeString, parseInputTimeString, type TimeValue } from "@/core/utils/date-input-format";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { cn } from "@/ui/utils/cn";
import { Clock } from "lucide-react";
import * as React from "react";

export interface TimeInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value?: TimeValue | null;
    onTimeChange?: (time: TimeValue | null) => void;
}

export const TimeInput = React.forwardRef<HTMLInputElement, TimeInputProps>(
    ({ onTimeChange, onBlur, className, value, placeholder, disabled, ...props }, ref) => {
        const inputRef = React.useRef<HTMLInputElement>(null);
        const isFocusedRef = React.useRef(false);
        
        // Track the raw input string locally to allow free typing without reset
        const [inputValue, setInputValue] = React.useState(() => formatInputTimeString(value ?? null));

        // Sync local state when parent value changes externally (e.g., form reset, picker selection)
        // Skip syncing if the input is focused (user is typing)
        React.useEffect(() => {
            if (!isFocusedRef.current) {
                setInputValue(formatInputTimeString(value ?? null));
            }
        }, [value]);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const timeStr = e.target.value;
            setInputValue(timeStr);

            // Only propagate to parent when input is empty or parses to valid time
            if (!timeStr.trim()) {
                onTimeChange?.(null);
                return;
            }

            const time = parseInputTimeString(timeStr);
            if (time) {
                onTimeChange?.(time);
            }
        };

        const handleFocus = () => {
            isFocusedRef.current = true;
        };

        const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
            isFocusedRef.current = false;
            // Sync with parent value on blur to ensure consistency
            setInputValue(formatInputTimeString(value ?? null));
            // Call external onBlur handler if provided
            onBlur?.(e);
        };

        const openPicker = () => {
            inputRef.current?.showPicker();
        };

        return (
            <InputGroup className={cn(className, "custom-time-picker")}>
                <InputGroupInput
                    {...props}
                    ref={(el) => {
                        inputRef.current = el;
                        if (typeof ref === 'function') ref(el);
                        else if (ref) ref.current = el;
                    }}
                    type="time"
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
                    <Clock />
                </InputGroupButton>
            </InputGroup>
        );
    }
);

TimeInput.displayName = "TimeInput";