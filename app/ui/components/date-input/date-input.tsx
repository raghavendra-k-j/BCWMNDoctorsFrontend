import * as React from "react";
import { AriaDatePicker } from "@/ui/components/aria-datepicker/aria-date-picker";

export interface DateInputProps {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
    className?: string;
    disabled?: boolean;
    fromYear?: number;
    toYear?: number;
}

export const DateInput = React.forwardRef<HTMLDivElement, DateInputProps>(
    ({ onDateChange, className, value, disabled, fromYear, toYear }, _ref) => {
        return (
            <AriaDatePicker
                value={value}
                onChange={onDateChange}
                className={className}
                disabled={disabled}
                fromYear={fromYear}
                toYear={toYear}
            />
        );
    }
);

DateInput.displayName = "DateInput";
