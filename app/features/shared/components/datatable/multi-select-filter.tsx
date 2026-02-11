import { Button } from "@/ui/components/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { Check, ChevronDown, ChevronUp, Funnel, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

export interface MultiSelectFilterOption {
    key: string;
    label: string;
}

export interface MultiSelectFilterProps<T = string> {
    heading?: string;
    options: MultiSelectFilterOption[];
    value?: T[];
    triggerIcon?: LucideIcon;
    /**
     * Called when filter is applied. Returns the selected keys.
     * If no options selected, returns null.
     */
    onFilterSelected: (selectedKeys: T[] | null) => void;
    className?: string;
    optionsContainerClassName?: string;
    popoverContentClassName?: string;
}

export function MultiSelectFilter<T = string>({
    heading = "Filter",
    options,
    value,
    triggerIcon: TriggerIcon = Funnel,
    onFilterSelected,
    className = "",
    optionsContainerClassName = "",
    popoverContentClassName = "",
}: MultiSelectFilterProps<T>) {
    const [isOpen, setIsOpen] = useState(false);
    const [internalSelectedKeys, setInternalSelectedKeys] = useState<string[]>([]);
    const [isOptionsExpanded, setIsOptionsExpanded] = useState(true);

    // Tracks the keys that were last applied (persists across renders,
    // independent of the value prop which may be stale due to DataTableStore
    // holding a ref to the initial columns).
    const [appliedKeys, setAppliedKeys] = useState<string[]>(() => {
        return value ? value.map(v => String(v)) : [];
    });

    // Sync internal state when popover opens
    useEffect(() => {
        if (isOpen) {
            // When the popover opens, initialise checkboxes from the last applied state
            setInternalSelectedKeys([...appliedKeys]);
        }
    }, [isOpen]);

    // Also keep appliedKeys in sync if the parent value prop ever updates
    // (e.g. after DataTableStore columns are refreshed)
    useEffect(() => {
        if (value) {
            setAppliedKeys(value.map(v => String(v)));
        }
    }, [value]);

    // Reset internal state when popover closes without apply
    const handleOpenChange = (open: boolean) => {
        if (!open) {
            // Reset to applied state when closing without apply
            setInternalSelectedKeys([...appliedKeys]);
        }
        setIsOpen(open);
    };

    const handleToggleOption = (key: string) => {
        setInternalSelectedKeys((prev) => {
            if (prev.includes(key)) {
                return prev.filter((k) => k !== key);
            } else {
                return [...prev, key];
            }
        });
    };

    const handleSelectAll = () => {
        if (internalSelectedKeys.length === options.length) {
            setInternalSelectedKeys([]);
        } else {
            setInternalSelectedKeys(options.map((opt) => opt.key));
        }
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        setInternalSelectedKeys([]);
        setAppliedKeys([]);
        onFilterSelected(null);
        setIsOpen(false);
    };

    const handleCancel = () => {
        // Reset to applied state and close - will be handled by handleOpenChange
        setIsOpen(false);
    };

    const handleApply = () => {
        const result = internalSelectedKeys.length === 0
            ? null
            : internalSelectedKeys as T[];
        // Persist the applied keys internally so they survive stale prop issues
        setAppliedKeys(internalSelectedKeys.length === 0 ? [] : [...internalSelectedKeys]);
        onFilterSelected(result);
        setIsOpen(false);
    };

    // Use appliedKeys (internal state) instead of value prop for the active indicator,
    // matching how DateRangeSelector uses internal state for its hasFilter check.
    const hasFilter = appliedKeys.length > 0;
    const allSelected = internalSelectedKeys.length === options.length;
    const someSelected = internalSelectedKeys.length > 0 && !allSelected;

    return (
        <Popover open={isOpen} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    className={cn(
                        "p-1 hover:bg-(--table-row-hover-bg) rounded transition-colors cursor-pointer",
                        className
                    )}
                >
                    <TriggerIcon
                        className={cn("size-3.5", hasFilter ? "text-primary" : "text-tertiary")}
                    />
                </button>
            </PopoverTrigger>
            <PopoverContent
                className={cn("w-72 p-0 border border-default flex flex-col", popoverContentClassName)}
                align="start"
                sideOffset={4}
                collisionPadding={20}
                style={{ maxHeight: 'calc(var(--radix-popover-content-available-height) - 24px)' }}
            >
                {/* Header */}
                <div className="px-3 pt-2.5 pb-2 flex-shrink-0">
                    <p className="text-sm font-bold text-default">{heading}</p>
                </div>

                {/* Main Content - Scrollable */}
                <div className="flex-1 overflow-y-auto min-h-0">
                    {/* Select All */}
                    <div className="px-2 pt-2 pb-2 border-b border-default">
                        <div
                            onClick={handleSelectAll}
                            className={cn(
                                "text-[13px] text-default cursor-pointer rounded px-3 py-2 hover:bg-primary-50 flex items-center justify-between"
                            )}
                        >
                            <span>Select All</span>
                            <div className="size-4 rounded border border-default flex items-center justify-center bg-surface">
                                {allSelected ? (
                                    <Check className="size-3 text-primary" />
                                ) : someSelected ? (
                                    <div className="size-2.5 bg-primary rounded-sm" />
                                ) : null}
                            </div>
                        </div>
                    </div>

                    {/* Options Toggle */}
                    <div
                        onClick={() => setIsOptionsExpanded(!isOptionsExpanded)}
                        className="px-2 pt-2 pb-2 flex items-center justify-between text-[13px] text-default cursor-pointer rounded mx-2 hover:bg-primary-50"
                    >
                        <span>Options</span>
                        {isOptionsExpanded ? (
                            <ChevronUp className="size-3.5" />
                        ) : (
                            <ChevronDown className="size-3.5" />
                        )}
                    </div>

                    {/* Options List */}
                    {isOptionsExpanded && (
                        <div className={cn("px-2 pb-2", optionsContainerClassName)}>
                            <div className="space-y-0.5">
                                {options.map((option) => {
                                    const isSelected = internalSelectedKeys.includes(option.key);
                                    return (
                                        <div
                                            key={option.key}
                                            onClick={() => handleToggleOption(option.key)}
                                            className={cn(
                                                "text-[13px] text-default cursor-pointer rounded px-3 py-2 hover:bg-primary-50 flex items-center justify-between",
                                                isSelected && "bg-primary-50 text-primary"
                                            )}
                                        >
                                            <span>{option.label}</span>
                                            <div
                                                className={cn(
                                                    "size-4 rounded border flex items-center justify-center bg-surface",
                                                    isSelected
                                                        ? "border-primary bg-primary"
                                                        : "border-default"
                                                )}
                                            >
                                                {isSelected && <Check className="size-3 text-surface" />}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer - Fixed at bottom */}
                <div className="border-t border-default bg-neutral-50 p-2 flex justify-between flex-shrink-0">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => handleClear(e)}
                        className="text-destructive hover:text-destructive h-7 text-xs px-3"
                    >
                        Clear
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleCancel}
                            className="h-7 text-xs px-3"
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="default"
                            size="sm"
                            onClick={handleApply}
                            className="h-7 text-xs px-3"
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
