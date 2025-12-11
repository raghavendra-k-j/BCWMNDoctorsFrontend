import { InputGroup, InputGroupButton, InputGroupInput } from "@/ui/components/input-group";
import { cn } from "@/ui/utils/cn";
import { Calendar } from "lucide-react";
import * as React from "react";

// ────────────────────────────────────────────────────────────────────────────
// Date/Time Formatting Utilities
// ────────────────────────────────────────────────────────────────────────────

function formatDateTimeLocal(date: Date | null): string {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function parseDateTimeLocal(dateTimeStr: string): Date | null {
    if (!dateTimeStr) return null;
    const date = new Date(dateTimeStr);
    return isNaN(date.getTime()) ? null : date;
}

// ────────────────────────────────────────────────────────────────────────────
// DateTimeInput Component
// ────────────────────────────────────────────────────────────────────────────

export interface DateTimeInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value?: Date | null;
    onDateChange?: (date: Date | null) => void;
}

export const DateTimeInput = React.forwardRef<HTMLInputElement, DateTimeInputProps>(
    ({ onDateChange, className, value, placeholder, disabled, ...props }, ref) => {
        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const dateStr = e.target.value;
            const date = parseDateTimeLocal(dateStr);
            onDateChange?.(date);
        };

        const inputRef = React.useRef<HTMLInputElement>(null);

        const openPicker = () => {
            inputRef.current?.showPicker();
        };

        return (
            <InputGroup className={cn(className, "custom-datetime-picker")}>
                <InputGroupInput
                    ref={(el) => {
                        inputRef.current = el;
                        if (typeof ref === 'function') ref(el);
                        else if (ref) ref.current = el;
                    }}
                    type="datetime-local"
                    value={formatDateTimeLocal(value ?? null)}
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

DateTimeInput.displayName = "DateTimeInput";
