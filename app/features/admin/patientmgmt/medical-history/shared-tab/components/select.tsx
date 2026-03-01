"use client";

import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { Check, ChevronDown } from "lucide-react";
import * as React from "react";

interface SelectProps<T = string> {
    options: T[];
    value: string | string[];
    onChange: (value: string | string[]) => void;
    getLabel: (option: T) => string;
    getValue: (option: T) => string;
    placeholder?: string;
    disabled?: boolean;
    multiple?: boolean;
    clearOptionLabel?: string | null;
    clearOptionPosition?: "TOP" | "BOTTOM";
}

interface SelectContextValue<T> {
    value: string | string[];
    multiple: boolean;
    onSelectOption: (option: T) => void;
    isSelected: (option: T) => boolean;
    getLabel: (option: T) => string;
    getValue: (option: T) => string;
}

const SelectContext = React.createContext<SelectContextValue<any> | null>(null);

function useSelectContext<T>(): SelectContextValue<T> {
    const context = React.useContext(SelectContext);
    if (!context) {
        throw new Error("Select components must be used within Select");
    }
    return context as SelectContextValue<T>;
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
interface SelectValueProps<T> {
    options: T[];
    placeholder?: string;
    multiple?: boolean;
    value: string | string[];
    onRemoveTag?: (option: T, e: React.MouseEvent) => void;
    disabled?: boolean;
    getLabel: (option: T) => string;
    getValue: (option: T) => string;
}

function SelectValue<T>({ options, placeholder, multiple, value, onRemoveTag, disabled, getLabel, getValue }: SelectValueProps<T>) {
    const values = Array.isArray(value) ? value : [];

    const getDisplayLabel = React.useCallback((id: string): string => {
        const option = options.find(opt => getValue(opt) === id);
        return option ? getLabel(option) : id;
    }, [options, getLabel, getValue]);

    const displayValue = React.useMemo(() => {
        if (multiple) {
            if (values.length === 0) return placeholder || "Select...";
            if (values.length === 1) return getDisplayLabel(values[0]);
            return `${values.length} selected`;
        }
        const singleValue = typeof value === "string" ? value : "";
        return singleValue ? getDisplayLabel(singleValue) : (placeholder || "Select...");
    }, [value, multiple, values, placeholder, getDisplayLabel]);

    return (
        <span className={displayValue === (placeholder || "Select...") ? "text-muted-foreground" : ""}>
            {displayValue}
        </span>
    );
}

//#region SelectContent
interface SelectContentProps<T> {
    children: React.ReactNode;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    filteredOptions: T[];
    className?: string;
}

function SelectContent<T>({ children, open, onOpenChange, filteredOptions, className }: SelectContentProps<T>) {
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
interface SelectItemProps<T> {
    option: T;
    className?: string;
}

function SelectItem<T>({ option, className }: SelectItemProps<T>) {
    const { isSelected, onSelectOption, multiple, getLabel, getValue } = useSelectContext<T>();
    const selected = isSelected(option);
    const label = getLabel(option);

    return (
        <button
            key={getValue(option)}
            type="button"
            onClick={() => onSelectOption(option)}
            className={cn(
                "w-full px-2 py-1 text-sm text-left transition-colors cursor-pointer",
                "flex items-center justify-between gap-2",
                "hover:bg-(--dropdown-item-hover-bg)",
                "focus:bg-(--dropdown-item-focus-bg)",
                "focus:outline-none",
                "active:bg-(--dropdown-item-active-bg)",
                selected && "bg-primary-50",
                className
            )}
        >
            <span className="truncate flex-1">{label}</span>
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
interface SelectRadioItemProps<T> {
    option: T;
    className?: string;
}

function SelectRadioItem<T>({ option, className }: SelectRadioItemProps<T>) {
    const { isSelected, onSelectOption, getLabel, getValue } = useSelectContext<T>();
    const selected = isSelected(option);
    const label = getLabel(option);

    return (
        <button
            key={getValue(option)}
            type="button"
            onClick={() => onSelectOption(option)}
            className={cn(
                "w-full px-2 py-1 text-sm text-left transition-colors cursor-pointer",
                "flex items-center justify-between gap-2",
                "hover:bg-(--dropdown-item-hover-bg)",
                "focus:bg-(--dropdown-item-focus-bg)",
                "focus:outline-none",
                "active:bg-(--dropdown-item-active-bg)",
                selected && "bg-primary-50",
                className
            )}
        >
            <span className="truncate flex-1">{label}</span>
            <div className={cn(
                "shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
                selected ? "border-primary-600" : "border-gray-300"
            )}>
                {selected && <div className="w-2 h-2 rounded-full bg-primary-600" />}
            </div>
        </button>
    );
}

//#region ClearOptionButton
function ClearOptionButton({ label, hasValue, onClick }: { label: string; hasValue: boolean; onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "w-full px-2 py-1 text-sm text-left transition-colors cursor-pointer",
                "flex items-center justify-between gap-2",
                "hover:bg-(--dropdown-item-hover-bg) focus:outline-none",
                !hasValue && "bg-primary-50"
            )}
        >
            <span className="truncate flex-1">{label}</span>
            <div className={cn(
                "shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
                !hasValue ? "border-primary-600" : "border-gray-300"
            )}>
                {!hasValue && <div className="w-2 h-2 rounded-full bg-primary-600" />}
            </div>
        </button>
    );
}
//#endregion

//#region Main Select Component
export function Select<T>({ options, value, onChange, getLabel, getValue, placeholder, disabled, multiple = false, clearOptionLabel, clearOptionPosition = "BOTTOM" }: SelectProps<T>) {
    const [open, setOpen] = React.useState(false);

    const handleSelectOption = React.useCallback((option: T) => {
        const optionValue = getValue(option);
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            if (values.includes(optionValue)) {
                onChange(values.filter(v => v !== optionValue));
            } else {
                onChange([...values, optionValue]);
            }
        } else {
            onChange(optionValue);
            setOpen(false);
        }
    }, [multiple, value, onChange, getValue]);

    const handleClear = React.useCallback(() => {
        onChange(multiple ? [] : "");
        setOpen(false);
    }, [multiple, onChange]);

    const handleRemoveTag = React.useCallback((option: T, e: React.MouseEvent) => {
        e.stopPropagation();
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            const optionValue = getValue(option);
            onChange(values.filter(v => v !== optionValue));
        }
    }, [multiple, value, onChange, getValue]);

    const isSelected = React.useCallback((option: T) => {
        const optionValue = getValue(option);
        if (multiple) {
            const values = Array.isArray(value) ? value : [];
            return values.includes(optionValue);
        }
        return value === optionValue;
    }, [multiple, value, getValue]);

    const contextValue = React.useMemo(() => ({
        value,
        multiple,
        onSelectOption: handleSelectOption,
        isSelected,
        getLabel,
        getValue
    }), [value, multiple, handleSelectOption, isSelected, getLabel, getValue]);

    const filteredOptions = options;
    const hasValue = multiple ? (Array.isArray(value) && value.length > 0) : !!value;

    return (
        <SelectContext.Provider value={contextValue}>
            <Popover open={open} onOpenChange={setOpen}>
                <SelectTrigger disabled={disabled} open={open} onOpenChange={setOpen}>
                    <SelectValue
                        options={options}
                        placeholder={placeholder}
                        multiple={multiple}
                        value={value}
                        onRemoveTag={handleRemoveTag}
                        disabled={disabled}
                        getLabel={getLabel}
                        getValue={getValue}
                    />
                </SelectTrigger>
                <SelectContent open={open} onOpenChange={setOpen} filteredOptions={filteredOptions}>
                    {clearOptionLabel && clearOptionPosition === "TOP" && (
                        <ClearOptionButton label={clearOptionLabel} hasValue={hasValue} onClick={handleClear} />
                    )}
                    {multiple ? (
                        filteredOptions.map((option) => (
                            <SelectItem key={getValue(option)} option={option} />
                        ))
                    ) : (
                        filteredOptions.map((option) => (
                            <SelectRadioItem key={getValue(option)} option={option} />
                        ))
                    )}
                    {clearOptionLabel && clearOptionPosition === "BOTTOM" && (
                        <ClearOptionButton label={clearOptionLabel} hasValue={hasValue} onClick={handleClear} />
                    )}
                </SelectContent>
            </Popover>
        </SelectContext.Provider>
    );
}

export { SelectContent, SelectItem, SelectRadioItem, SelectTrigger, SelectValue };

