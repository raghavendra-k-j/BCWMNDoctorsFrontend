import * as React from "react";
import { AriaTimePicker } from "@/ui/components/aria-datepicker/aria-time-picker";
import type { TimeValue } from "@/core/utils/date-input-format";

export interface TimeInputProps {
    value?: TimeValue | null;
    onTimeChange?: (time: TimeValue | null) => void;
    className?: string;
    disabled?: boolean;
    use12Hour?: boolean;
}

export const TimeInput = React.forwardRef<HTMLDivElement, TimeInputProps>(
    ({ onTimeChange, className, value, disabled, use12Hour = true }, _ref) => {
        return (
            <AriaTimePicker
                value={value}
                onChange={onTimeChange}
                className={className}
                disabled={disabled}
                use12Hour={use12Hour}
            />
        );
    }
);

TimeInput.displayName = "TimeInput";
