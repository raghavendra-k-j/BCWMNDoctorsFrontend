import * as React from "react";
import { Input } from "@/ui/components/input/input";
import { formatInputDateString, parseInputDateString } from "@/core/utils/date-input-format";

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

    return (
        <Input
            ref={ref}
            type="date"
            value={formatInputDateString(value ?? null)}
            onChange={handleChange}
            placeholder={placeholder}
            onPointerDownCapture={(e) => e.stopPropagation()}
            onClickCapture={(e) => e.stopPropagation()}
            disabled={disabled}
            className={className}
            {...props}
        />
    );
}
);

DateInput.displayName = "DateInput";