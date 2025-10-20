import * as React from "react";
import { Input } from "@/ui/components/input/input";

interface TimeInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    onTimeChange?: (time: { hours: number; minutes: number } | null) => void;
    value?: string;
}

export type { TimeInputProps };

export const TimeInput = React.forwardRef<HTMLInputElement, TimeInputProps>(({ onTimeChange, className, value, ...props }, ref) => {
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const timeValue = e.target.value;
        if (timeValue) {
            const [hours, minutes] = timeValue.split(':').map(Number);
            if (!isNaN(hours) && !isNaN(minutes) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
                onTimeChange?.({ hours, minutes });
            } else {
                onTimeChange?.(null);
            }
        } else {
            onTimeChange?.(null);
        }
    };

    return (
        <Input
            ref={ref}
            type="time"
            value={value}
            onChange={handleChange}
            onPointerDownCapture={(e) => e.stopPropagation()}
            onClickCapture={(e) => e.stopPropagation()}
            className={className}
            {...props}
        />
    );
}
);

TimeInput.displayName = "TimeInput";