import * as React from "react";
import { format } from "date-fns";
import { cn } from "@/ui/utils/cn";

interface DateSelectorProps extends React.InputHTMLAttributes<HTMLInputElement> {
    onDateChange?: (date: Date | null) => void;
}

export const DateSelector = React.forwardRef<HTMLInputElement, DateSelectorProps>(
    ({ onDateChange, className, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const value = e.target.value;
            if (value) {
                const date = new Date(value);
                onDateChange?.(date);
            } else {
                onDateChange?.(null);
            }
            props.onChange?.(e);
        };

        return (
            <input
                ref={ref}
                type="date"
                onChange={handleChange}
                className={cn(
                    `block w-full
                    rounded-[var(--input-radius)]
                    border border-[var(--input-border-color)]
                    bg-[var(--input-bg)]
                    px-[var(--input-padding-x)] py-[var(--input-padding-y)]
                    [font-size:var(--input-font-size)] [color:var(--input-text-color)]
                    shadow-[var(--input-shadow)]
                    placeholder:[color:var(--input-placeholder-color)]
                    focus:outline-none
                    focus:ring-2
                    focus:[--tw-ring-color:var(--input-ring-color)]
                    focus:[--tw-ring-offset-color:var(--input-ring-offset-color)]
                    disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--input-bg-disabled)]`,
                    className
                )}
                {...props}
            />
        );
    }
);

DateSelector.displayName = "DateSelector";