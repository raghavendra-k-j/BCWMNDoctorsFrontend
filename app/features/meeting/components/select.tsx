import { usePortalContainer } from "@/ui/components/portal-provider";
import { cn } from "@/ui/utils/cn";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";

export interface MeetingSelectOption {
    value: string;
    label: string;
}

export interface MeetingSelectProps {
    value: string | null;
    onValueChange: (value: string) => void;
    options: MeetingSelectOption[];
    placeholder?: string;
    disabled?: boolean;
    disabledMessage?: string;
    className?: string;
}

export function MeetingSelect({
    value,
    onValueChange,
    options,
    placeholder = "Select...",
    disabled = false,
    disabledMessage = "Not available",
    className
}: MeetingSelectProps) {
    const selectedLabel = options.find(o => o.value === value)?.label || placeholder;
    const portalContainer = usePortalContainer();

    if (options.length === 0 || disabled) {
        return (
            <div className={cn(
                `flex w-full items-center justify-between
                rounded-(--meeting-radius-sm)
                border border-(--meeting-panel-border-default)
                bg-(--meeting-panel-surface-bg)
                px-3 py-2.5
                text-sm text-(--meeting-panel-text-secondary)
                opacity-60 cursor-not-allowed`,
                className
            )}>
                <span className="truncate">{disabled ? disabledMessage : placeholder}</span>
                <ChevronDown className="size-4 opacity-50 ml-2 shrink-0" />
            </div>
        );
    }

    return (
        <SelectPrimitive.Root value={value ?? undefined} onValueChange={onValueChange}>
            <SelectPrimitive.Trigger
                className={cn(
                    `flex w-full items-center justify-between
                    rounded-(--meeting-radius-sm)
                    border border-(--meeting-panel-border-default)
                    bg-(--meeting-panel-surface-bg)
                    px-3 py-2.5
                    text-sm text-(--meeting-panel-text-default)
                    transition-all duration-150
                    hover:border-(--meeting-panel-border-strong)
                    focus:outline-none focus:ring-2 focus:ring-primary-500/50
                    cursor-pointer`,
                    className
                )}
            >
                <span className="truncate text-left flex-1 mr-2">{selectedLabel}</span>
                <SelectPrimitive.Icon asChild>
                    <ChevronDown className="size-4 opacity-60 shrink-0" />
                </SelectPrimitive.Icon>
            </SelectPrimitive.Trigger>

            <SelectPrimitive.Portal container={portalContainer}>
                <SelectPrimitive.Content
                    className={cn(
                        `relative z-100 max-h-60 overflow-hidden
                        rounded-(--meeting-popover-radius)
                        border border-(--meeting-panel-border-strong)
                        bg-(--meeting-panel-bg)
                        shadow-xl
                        data-[state=open]:animate-in data-[state=closed]:animate-out
                        data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0
                        data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95
                        data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2`
                    )}
                    position="popper"
                    sideOffset={4}
                >
                    <SelectPrimitive.Viewport
                        className="p-1 w-(--radix-select-trigger-width) max-w-[320px]"
                    >
                        {options.map((option) => (
                            <SelectPrimitive.Item
                                key={option.value}
                                value={option.value}
                                className={cn(
                                    `relative flex w-full items-center
                                    rounded-(--meeting-radius-sm)
                                    py-2 pl-8 pr-3
                                    text-sm text-(--meeting-panel-text-default)
                                    cursor-pointer select-none outline-none
                                    transition-colors duration-100
                                    focus:bg-(--meeting-panel-hover)
                                    data-[state=checked]:bg-primary-500/10 data-[state=checked]:text-primary-300`
                                )}
                            >
                                <span className="absolute left-2 flex size-4 items-center justify-center">
                                    <SelectPrimitive.ItemIndicator>
                                        <Check className="size-3.5 text-primary-400" />
                                    </SelectPrimitive.ItemIndicator>
                                </span>
                                <SelectPrimitive.ItemText asChild>
                                    <span className="line-clamp-2 leading-snug">
                                        {option.label}
                                    </span>
                                </SelectPrimitive.ItemText>
                            </SelectPrimitive.Item>
                        ))}
                    </SelectPrimitive.Viewport>
                </SelectPrimitive.Content>
            </SelectPrimitive.Portal>
        </SelectPrimitive.Root>
    );
}
