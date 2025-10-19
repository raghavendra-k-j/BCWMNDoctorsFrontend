import * as React from "react";
import { Input } from "@/ui/components/input/input";

interface DateSelectorProps {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export const DateSelector = React.forwardRef<HTMLInputElement, DateSelectorProps>(
    ({ onDateChange, className, value, placeholder, disabled, ...props }, ref) => {
        const stringValue = value ? value.toISOString().split('T')[0] : '';

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const dateStr = e.target.value;
            const date = dateStr ? new Date(dateStr + 'T00:00:00') : null;
            onDateChange?.(date);
        };

        return (
            <Input
                ref={ref}
                type="date"
                value={stringValue}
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

DateSelector.displayName = "DateSelector";