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
    ({ onDateChange, className, value, placeholder, disabled, ...props }, ref) => {
        const [localValue, setLocalValue] = React.useState(() => formatInputDateString(value ?? null));
        const inputRef = React.useRef<HTMLInputElement>(null);

        React.useEffect(() => {
            const localDate = parseInputDateString(localValue);
            const isSameDate =
                (localDate === null && value === null) ||
                (localDate && value && localDate.getTime() === value.getTime());

            if (!isSameDate) {
                setLocalValue(formatInputDateString(value ?? null));
            }
        }, [value]);

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const dateStr = e.target.value;
            setLocalValue(dateStr);

            if (!dateStr.trim()) {
                onDateChange?.(null);
                return;
            }

            const date = parseInputDateString(dateStr);
            if (date) {
                onDateChange?.(date);
            }
        };

        const openPicker = () => {
            inputRef.current?.showPicker();
        };

        return (
            <InputGroup className={cn(className, "custom-date-picker")}>
                <InputGroupInput
                    ref={(el) => {
                        inputRef.current = el;
                        if (typeof ref === 'function') ref(el);
                        else if (ref) ref.current = el;
                    }}
                    type="date"
                    value={localValue}
                    onChange={handleChange}
                    max="9999-12-31"
                    placeholder={placeholder}
                    data-empty={!localValue}
                    onPointerDownCapture={(e) => e.stopPropagation()}
                    onClickCapture={(e) => e.stopPropagation()}
                    disabled={disabled}
                    {...props}
                />
                <InputGroupButton onClick={openPicker}>
                    <Calendar />
                </InputGroupButton>
            </InputGroup>
        );
    }
);

DateInput.displayName = "DateInput";
