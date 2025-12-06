import { cn } from "@/ui/utils/cn";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Check } from "lucide-react";

interface MeetingRadioGroupProps<T = any> {
    options: T[];
    selectedValue: string | null;
    onChange: (value: string) => void;
    labelGetter: (option: T) => string;
    valueGetter: (option: T) => string;
    emptyMessage?: string;
    className?: string;
}

export function MeetingRadioGroup<T>({
    options,
    selectedValue,
    onChange,
    labelGetter,
    valueGetter,
    emptyMessage = "No options found",
    className,
}: MeetingRadioGroupProps<T>) {
    if (options.length === 0) {
        return (
            <div className="px-4 py-4 text-sm text-(--call-room-text-secondary) text-center">
                {emptyMessage}
            </div>
        );
    }

    return (
        <RadioGroupPrimitive.Root
            value={selectedValue ?? undefined}
            onValueChange={onChange}
            className={className}
        >
            {options.map((option) => (
                <MeetingRadioGroupItem
                    key={valueGetter(option)}
                    option={option}
                    labelGetter={labelGetter}
                    valueGetter={valueGetter}
                    isSelected={valueGetter(option) === selectedValue}
                />
            ))}
        </RadioGroupPrimitive.Root>
    );
}

function MeetingRadioGroupItem<T>({ option, labelGetter, valueGetter, isSelected }: {
    option: T;
    labelGetter: (option: T) => string;
    valueGetter: (option: T) => string;
    isSelected: boolean
}) {
    return (
        <label
            className={cn(
                "flex items-center gap-3 px-4 py-3 cursor-pointer",
                "transition-colors duration-150",
                isSelected
                    ? "bg-primary-500/10"
                    : "hover:bg-(--call-room-panel-hover)"
            )}
        >
            <RadioGroupPrimitive.Item
                value={valueGetter(option)}
                className={cn(
                    "size-5 shrink-0 rounded-full border-2",
                    "transition-all duration-150",
                    "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-(--call-room-panel-bg)",
                    isSelected
                        ? "border-primary-500 bg-primary-500"
                        : "border-(--call-room-panel-text-secondary)"
                )}
            >
                <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
                    <Check className="size-3 text-white stroke-3" />
                </RadioGroupPrimitive.Indicator>
            </RadioGroupPrimitive.Item>
            <span className={cn(
                "text-sm truncate",
                isSelected
                    ? "text-(--call-room-panel-text-default) font-medium"
                    : "text-(--call-room-panel-text-secondary)"
            )}>
                {labelGetter(option)}
            </span>
        </label>
    );
}
