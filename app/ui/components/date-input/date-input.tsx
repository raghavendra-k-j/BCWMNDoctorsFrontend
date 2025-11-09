import { formatInputDateString, parseInputDateString } from "@/core/utils/date-input-format";
import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { cn } from "@/ui/utils/cn";
import { Calendar } from "lucide-react";
import * as React from "react";

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(({ onDateChange, className, value, placeholder, disabled, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const dateStr = e.target.value;
        const date = parseInputDateString(dateStr);
        onDateChange?.(date);
    }

    const inputRef = React.useRef<HTMLInputElement>(null);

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
                value={formatInputDateString(value ?? null)}
                onChange={handleChange}
                placeholder={placeholder}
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