import type { DateRange } from "@/core/types/date-range";
import { Button } from "@/ui/components/button";
import { DateInput } from "@/ui/components/date-input/date-input";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover/popover-view";
import { cn } from "@/ui/utils/cn";
import { CalendarRange, Check } from "lucide-react";
import { useState } from "react";

export interface DateFilterOption {
    label: string;
    value: DateRange;
}

export interface DateFilterProps {
    title: string;
    icon?: React.ReactNode;
    options: DateFilterOption[];
    value: DateRange | null;
    onChange: (value: DateRange | null) => void;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    trigger: React.ReactNode;
}

function isSameDateRange(a: DateRange | null, b: DateRange | null): boolean {
    if (a === null && b === null) return true;
    if (a === null || b === null) return false;
    return a.startDate.getTime() === b.startDate.getTime() 
        && a.endDate.getTime() === b.endDate.getTime();
}

function FilterHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
    return (
        <div className="flex items-center gap-2 px-3 py-1.5 text-[10px] font-semibold text-tertiary uppercase tracking-wider">
            {icon}
            {title}
        </div>
    );
}

function PresetOption({ 
    label, 
    isSelected, 
    onSelect 
}: { 
    label: string; 
    isSelected: boolean; 
    onSelect: () => void;
}) {
    return (
        <button
            onClick={onSelect}
            className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer",
                isSelected 
                    ? "bg-primary-50 text-primary-700 font-medium" 
                    : "text-default hover:bg-neutral-50"
            )}
        >
            <span className="flex-1 text-left">{label}</span>
            {isSelected && <Check className="w-3.5 h-3.5 text-primary-600 shrink-0" />}
        </button>
    );
}

function CustomRangeButton({ 
    isSelected, 
    onClick 
}: { 
    isSelected: boolean; 
    onClick: () => void;
}) {
    return (
        <button
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-2.5 px-3 py-2 text-xs transition-colors cursor-pointer",
                isSelected 
                    ? "bg-primary-50 text-primary-700 font-medium" 
                    : "text-default hover:bg-neutral-50"
            )}
        >
            <CalendarRange className="w-3.5 h-3.5 shrink-0" />
            <span className="flex-1 text-left">Custom range</span>
            {isSelected && <Check className="w-3.5 h-3.5 text-primary-600 shrink-0" />}
        </button>
    );
}

function CustomRangeInputs({ 
    startDate, 
    endDate, 
    onStartDateChange, 
    onEndDateChange, 
    onApply, 
    onCancel 
}: { 
    startDate: Date | null; 
    endDate: Date | null; 
    onStartDateChange: (date: Date | null) => void;
    onEndDateChange: (date: Date | null) => void;
    onApply: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="px-3 py-3 border-t border-neutral-100 mt-1">
            <div className="space-y-3">
                <div>
                    <label className="block text-[10px] font-medium text-tertiary uppercase tracking-wider mb-1.5">
                        From Date
                    </label>
                    <DateInput value={startDate} onDateChange={onStartDateChange} className="w-full" />
                </div>
                <div>
                    <label className="block text-[10px] font-medium text-tertiary uppercase tracking-wider mb-1.5">
                        To Date
                    </label>
                    <DateInput value={endDate} onDateChange={onEndDateChange} className="w-full" />
                </div>
                <div className="flex gap-2 pt-1">
                    <Button variant="ghost" size="sm" className="flex-1 text-xs" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button 
                        variant="default" 
                        size="sm" 
                        className="flex-1 text-xs" 
                        onClick={onApply}
                        disabled={!startDate || !endDate}
                    >
                        Apply
                    </Button>
                </div>
            </div>
        </div>
    );
}

function ClearButton({ onClick }: { onClick: () => void }) {
    return (
        <>
            <div className="h-px bg-neutral-100 mx-2 my-1" />
            <button
                onClick={onClick}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-tertiary hover:text-default hover:bg-neutral-50 transition-colors cursor-pointer"
            >
                Clear filter
            </button>
        </>
    );
}

export function DateFilter({
    title,
    icon,
    options,
    value,
    onChange,
    open,
    onOpenChange,
    trigger,
}: DateFilterProps) {
    const [showCustomInputs, setShowCustomInputs] = useState(false);
    const [customStartDate, setCustomStartDate] = useState<Date | null>(value?.startDate ?? null);
    const [customEndDate, setCustomEndDate] = useState<Date | null>(value?.endDate ?? null);

    const selectedOption = options.find(opt => isSameDateRange(opt.value, value));
    const isCustomValue = value !== null && selectedOption === null;
    const hasValue = value !== null;

    const handlePresetSelect = (option: DateFilterOption) => {
        onChange(option.value);
        setShowCustomInputs(false);
        onOpenChange(false);
    };

    const handleCustomClick = () => {
        setShowCustomInputs(true);
        setCustomStartDate(value?.startDate ?? null);
        setCustomEndDate(value?.endDate ?? null);
    };

    const handleCustomApply = () => {
        if (customStartDate && customEndDate) {
            onChange({ startDate: customStartDate, endDate: customEndDate });
        }
        setShowCustomInputs(false);
        onOpenChange(false);
    };

    const handleClear = () => {
        onChange(null);
        setShowCustomInputs(false);
        onOpenChange(false);
    };

    const handleOpenChange = (newOpen: boolean) => {
        onOpenChange(newOpen);
        if (!newOpen) setShowCustomInputs(false);
    };

    return (
        <Popover open={open} onOpenChange={handleOpenChange}>
            <PopoverTrigger asChild>
                {trigger}
            </PopoverTrigger>
            <PopoverContent className="w-[260px] p-0" align="start" sideOffset={8}>
                <div className="py-1">
                    <FilterHeader icon={icon} title={title} />

                    {options.map((option, index) => (
                        <PresetOption
                            key={index}
                            label={option.label}
                            isSelected={isSameDateRange(option.value, value)}
                            onSelect={() => handlePresetSelect(option)}
                        />
                    ))}

                    {!showCustomInputs ? (
                        <CustomRangeButton isSelected={isCustomValue} onClick={handleCustomClick} />
                    ) : (
                        <CustomRangeInputs
                            startDate={customStartDate}
                            endDate={customEndDate}
                            onStartDateChange={setCustomStartDate}
                            onEndDateChange={setCustomEndDate}
                            onApply={handleCustomApply}
                            onCancel={() => setShowCustomInputs(false)}
                        />
                    )}

                    {hasValue && <ClearButton onClick={handleClear} />}
                </div>
            </PopoverContent>
        </Popover>
    );
}
