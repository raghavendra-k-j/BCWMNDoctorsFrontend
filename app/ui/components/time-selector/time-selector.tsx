import * as React from "react";
import { Input } from "@/ui/components/input/input";

interface TimeSelectorProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    onTimeChange?: (time: { hours: number; minutes: number } | null) => void;
    value?: string;
}

export type { TimeSelectorProps };

export const TimeSelector = React.forwardRef<HTMLInputElement, TimeSelectorProps>(
    ({ onTimeChange, className, value, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const timeValue = e.target.value;
            if (timeValue) {
                const [hours, minutes] = timeValue.split(':').map(Number);
                onTimeChange?.({ hours, minutes });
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

TimeSelector.displayName = "TimeSelector";