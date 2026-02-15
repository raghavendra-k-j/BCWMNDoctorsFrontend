"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import * as React from "react";

interface SelectProps {
    options: string[];
    value: string | string[];
    onChange: (value: string | string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    multiple?: boolean;
}

interface SelectContextValue {
    value: string | string[];
    multiple: boolean;
    onSelectOption: (option: string) => void;
    isSelected: (option: string) => boolean;
}

const SelectContext = React.createContext<SelectContextValue | null>(null);

function useSelectContext() {
    const context = React.useContext(SelectContext);
    if (!context) {
        throw new Error("Select components must be used within Select");
    }
    return context;
}

//#region SelectTrigger
interface SelectTriggerProps {
    children: React.ReactNode;
    disabled?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    className?: string;
}

function SelectTrigger({ children, disabled, open, onOpenChange, className }: SelectTriggerProps) {
    return (
        <PopoverTrigger asChild>
            <div
                className={cn(
                    "w-auto max-w-full text-sm border border-default text-default bg-surface",
                    "focus-within:outline-none focus-within:ring-2 focus-within:ring-primary-400 focus-within:ring-offset-1",
                    "transition-colors",
                    !disabled && "cursor-pointer",
                    open && "ring-2 ring-primary-400 ring-offset-1",
                    disabled && "border-neutral-200 bg-neutral-100 text-neutral-400 cursor-not-allowed opacity-70",
                    className
                )}
            >
                <div
                    className={cn(
                        "flex items-center justify-between gap-1 min-w-[100px]",
                        "min-h-[32px] px-2 py-1"
                    )}
                    onClick={() => !disabled && onOpenChange(!open)}
                >
                    {children}
                    <ChevronDown
                        size={13}
                        className={cn(
                            "shrink-0 transition-transform duration-200",
                            disabled && "text-neutral-400",
                            !disabled && "text-muted-foreground",
                            open && !disabled && "rotate-180"
                        )}
                    />
                </div>
            </div>
        </PopoverTrigger>
    );
}

//#region SelectValue
interface SelectValueProps {
    placeholder?: string;
    multiple?: boolean;
    value: string | string[];
    onRemoveTag?: (option: string, e: React.MouseEvent) => void;
    disabled?: boolean;
}

function SelectValue({ placeholder, multiple, value, onRemoveTag, disabled }: SelectValueProps) {
    const values = Array.isArray(value) ? value : [];
    const displayValue = React.useMemo(() => {
        if (multiple) {
            if (values.length === 0) return placeholder || "Select...";
            if (values.length === 1) return values[0];
            return `${values.length} selected`;
        }
        const singleValue = typeof value === "string" ? value : "";
        return singleValue || (placeholder || "Select...");
    }, [value, multiple, values.length, placeholder]);

    return (
        <span className={displayValue === (placeholder || "Select...") ? "text-muted-foreground" : ""}>
            {displayValue}
        </span>
    );
}

//#region SelectContent
interface SelectContentProps {
    children: React.ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    filteredOptions: string[];
    className?: string;
}

function SelectContent({ children, open, onOpenChange, filteredOptions, className }: SelectContentProps) {
    return (
        <PopoverContent
            align="start"
            side="bottom"
            sideOffset={4}
            className={cn("w-auto min-w-[var(--radix-popover-trigger-width)] max-w-[300px] p-1", className)}
            onOpenAutoFocus={(e) => e.preventDefault()}
        >
            <div className="max-h-[240px] overflow-y-auto">
                {filteredOptions.length === 0 ? (
                    <div className="py-6 text-center text-sm text-muted-foreground">
                        No options found
                    </div>
                ) : (
                    <div className="flex flex-col">
                        {children}
                    </div>
                )}
            </div>
        </PopoverContent>
    );
}

//#region SelectItem
interface SelectItemProps {
    option: string;
    className?: string;
}

function SelectItem({ option, className }: SelectItemProps) {
    const { isSelected, onSelectOption, multiple } = useSelectContext();
    const selected = isSelected(option);

    return (
        <button
            key={option}
            type="button"
            onClick={() => onSelectOption(option)}
            className={cn(
                "w-full px-2 py-1 text-sm text-left transition-colors rounded",
                "flex items-center justify-between gap-2",
                "hover:bg-(--dropdown-item-hover-bg)",
                "focus:bg-(--dropdown-item-focus-bg)",
                "focus:outline-none",
                "active:bg-(--dropdown-item-active-bg)",
                selected && "bg-primary-50",
                className
            )}
        >
            <span className="truncate flex-1">{option}</span>
            {multiple ? (
                <div className={cn(
                    "shrink-0 w-4 h-4 rounded-sm border-2 flex items-center justify-center transition-colors",
                    selected ? "bg-primary-600 border-primary-600" : "border-gray-300"
                )}>
                    {selected && <Check size={11} className="text-white" />}
                </div>
            ) : (
                selected && <Check size={13} className="shrink-0 text-primary-600" />
            )}
        </button>
    );
}

//#region SelectRadioItem
interface SelectRadioItemProps extends SelectItemProps {
    option: string;
    className?: string;
}

function SelectRadioItem({ option, className }: SelectRadioItemProps) {
    const { isSelected, onSelectOption } = useSelectContext();
    const selected = isSelected(option);

    return (
        <button
            key={option}
            type="button"
            onClick={() => onSelectOption(option)}
            className={cn(
                "w-full px-2 py-1 text-sm text-left transition-colors rounded",
                "flex items-center justify-between gap-2",
                "hover:bg-(--dropdown-item-hover-bg)",
                "focus:bg-(--dropdown-item-focus-bg)",
                "focus:outline-none",
                "active:bg-(--dropdown-item-active-bg)",
                selected && "bg-primary-50",
                className
            )}
        >
            <span className="truncate flex-1">{option}</span>
            <div className={cn(
                "shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
                selected ? "border-primary-600" : "border-gray-300"
            )}>
                {selected && <div className="w-2 h-2 rounded-full bg-primary-600" />}
            </div>
        </button>
    );
}

//#region Main Select Component
export function Select({ options, value, onChange, placeholder, disabled, multiple = false }: SelectProps) {
    const [open, setOpen] = React.useState(false);

    const handleSelectOption = React.useCallback((option: string) => {
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            if (values.includes(option)) {
                onChange(values.filter(v => v !== option));
            } else {
                onChange([...values, option]);
            }
        } else {
            onChange(option);
            setOpen(false);
        }
    }, [multiple, value, onChange]);

    const handleRemoveTag = React.useCallback((option: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            onChange(values.filter(v => v !== option));
        }
    }, [multiple, value, onChange]);

    const isSelected = React.useCallback((option: string) => {
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            return values.includes(option);
        }
        return value === option;
    }, [multiple, value]);

    const contextValue = React.useMemo(() => ({
        value,
        multiple,
        onSelectOption: handleSelectOption,
        isSelected
    }), [value, multiple, handleSelectOption, isSelected]);

    const filteredOptions = options; // Can add search/filter logic here

    return (
        <SelectContext.Provider value={contextValue}>
            <Popover open={open} onOpenChange={setOpen}>
                <SelectTrigger disabled={disabled} open={open} onOpenChange={setOpen}>
                    <SelectValue
                        placeholder={placeholder}
                        multiple={multiple}
                        value={value}
                        onRemoveTag={handleRemoveTag}
                        disabled={disabled}
                    />
                </SelectTrigger>
                <SelectContent open={open} onOpenChange={setOpen} filteredOptions={filteredOptions}>
                    {multiple ? (
                        filteredOptions.map((option) => (
                            <SelectItem key={option} option={option} />
                        ))
                    ) : (
                        filteredOptions.map((option) => (
                            <SelectRadioItem key={option} option={option} />
                        ))
                    )}
                </SelectContent>
            </Popover>
        </SelectContext.Provider>
    );
}

export { SelectTrigger, SelectValue, SelectContent, SelectItem, SelectRadioItem };
