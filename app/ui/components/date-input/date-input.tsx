import * as React from "react";
import { AriaDatePicker } from "@/ui/components/aria-datepicker/aria-date-picker";

export interface DateInputProps {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
    className?: string;
    disabled?: boolean;
    fromYear?: number;
    toYear?: number;
    clearable?: boolean;
    clearText?: string;
}

export const DateInput = React.forwardRef<HTMLDivElement, DateInputProps>(
    ({ onDateChange, className, value, disabled, fromYear, toYear, clearable, clearText = "Clear" }, _ref) => {
        if (clearable) {
            return (
                <div className={className}>
                    <div className="flex justify-end min-h-[1.25rem] mb-0.5">
                        {value && (
                            <button
                                type="button"
                                onClick={() => onDateChange?.(null)}
                                className="text-xs text-primary hover:underline font-medium"
                            >
                                {clearText}
                            </button>
                        )}
                    </div>
                    <AriaDatePicker
                        value={value}
                        onChange={onDateChange}
                        disabled={disabled}
                        fromYear={fromYear}
                        toYear={toYear}
                    />
                </div>
            );
        }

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
