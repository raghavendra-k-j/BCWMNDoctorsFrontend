import { useEffect, useState } from "react";
import {
    ArrowDownWideNarrow,
    ArrowUpNarrowWide,
    ChevronDown,
    ChevronUp,
    Funnel,
    Minus,
    type LucideIcon,
} from "lucide-react";
import { Button } from "@/ui/components/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import type { DateRange } from "@/core/types/date-range";
import { cn } from "@/ui/utils/cn";
import { DateRangeSortValue } from "./models";

// Helper to format Date to YYYY-MM-DD for input
function dateToInputValue(date: Date | null): string {
    if (!date) return "";
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

// Helper to format Date to HH:MM for time input
function dateToTimeValue(date: Date | null): string {
    if (!date) return "";
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

// Helper to parse YYYY-MM-DD input to Date
function inputValueToDate(value: string): Date | null {
    if (!value) return null;
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day);
}

// Helper to parse HH:MM input to apply to Date
function applyTimeToDate(date: Date, timeValue: string): Date {
    const [hours, minutes] = timeValue.split(":").map(Number);
    const result = new Date(date);
    result.setHours(hours, minutes, 0, 0);
    return result;
}

export interface DateRangeSelectorSuggestion {
    label: string;
    range: DateRange | null;
}

export interface DateRangeSelectorProps {
    heading?: string;
    sortLabel?: string;
    value?: {
        dateRange: DateRange | null;
        sort: DateRangeSortValue;
    };
    suggestions?: DateRangeSelectorSuggestion[];
    triggerIcon?: LucideIcon;
    icons?: {
        asc?: LucideIcon;
        desc?: LucideIcon;
        none?: LucideIcon;
    };
    onDateRangeSelected: (result: { dateRange: DateRange | null; sort: DateRangeSortValue } | null) => void;
    className?: string;
    suggestionsContainerClassName?: string;
    sortContainerClassName?: string;
    popoverContentClassName?: string;
}

const DEFAULT_SUGGESTIONS: DateRangeSelectorSuggestion[] = [
    {
        label: "Today",
        range: {
            startDate: new Date(new Date().setHours(0, 0, 0, 0)),
            endDate: new Date(new Date().setHours(23, 59, 59, 999)),
        },
    },
    {
        label: "Yesterday",
        range: {
            startDate: new Date(new Date(Date.now() - 86400000).setHours(0, 0, 0, 0)),
            endDate: new Date(new Date(Date.now() - 86400000).setHours(23, 59, 59, 999)),
        },
    },
    {
        label: "Tomorrow",
        range: {
            startDate: new Date(new Date(Date.now() + 86400000).setHours(0, 0, 0, 0)),
            endDate: new Date(new Date(Date.now() + 86400000).setHours(23, 59, 59, 999)),
        },
    },
    {
        label: "This Week",
        range: (() => {
            const now = new Date();
            const day = now.getDay();
            const diff = now.getDate() - day + (day === 0 ? -6 : 1);
            const start = new Date(now.setDate(diff));
            start.setHours(0, 0, 0, 0);
            const end = new Date(start);
            end.setDate(end.getDate() + 6);
            end.setHours(23, 59, 59, 999);
            return { startDate: start, endDate: end };
        })(),
    },
    {
        label: "This Month",
        range: {
            startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1, 0, 0, 0),
            endDate: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0, 23, 59, 59),
        },
    },
    { label: "All Time", range: null },
];

const DEFAULT_ICONS = {
    none: Minus,
    asc: ArrowUpNarrowWide,
    desc: ArrowDownWideNarrow,
};

export function DateRangeSelector({
    heading = "Date",
    sortLabel = "Sort By",
    value,
    suggestions = DEFAULT_SUGGESTIONS,
    triggerIcon: TriggerIcon = Funnel,
    icons = {},
    onDateRangeSelected,
    className = "",
    suggestionsContainerClassName = "",
    sortContainerClassName = "",
    popoverContentClassName = "",
}: DateRangeSelectorProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [internalDateRange, setInternalDateRange] = useState<DateRange | null>(null);
    const [internalSort, setInternalSort] = useState<DateRangeSortValue>(DateRangeSortValue.NONE);
    const [isCustomRangeExpanded, setIsCustomRangeExpanded] = useState(false);
    const [customStartDate, setCustomStartDate] = useState<string>("");
    const [customStartTime, setCustomStartTime] = useState<string>("");
    const [customEndDate, setCustomEndDate] = useState<string>("");
    const [customEndTime, setCustomEndTime] = useState<string>("");

    // Filter out undefined values before merging to preserve defaults
    const filteredIcons = Object.fromEntries(
        Object.entries(icons).filter(([, v]) => v !== undefined)
    ) as typeof icons;
    const mergedIcons = { ...DEFAULT_ICONS, ...filteredIcons };

    // Sync internal state when value prop changes or popover opens
    useEffect(() => {
        if (isOpen && value) {
            setInternalDateRange(value.dateRange);
            setInternalSort(value.sort);
            if (value.dateRange) {
                setCustomStartDate(dateToInputValue(value.dateRange.startDate));
                setCustomEndDate(dateToInputValue(value.dateRange.endDate));
                setCustomStartTime(dateToTimeValue(value.dateRange.startDate));
                setCustomEndTime(dateToTimeValue(value.dateRange.endDate));
            } else {
                setCustomStartDate("");
                setCustomEndDate("");
                setCustomStartTime("");
                setCustomEndTime("");
            }
        }
    }, [isOpen, value]);

    // Reset internal state when popover closes without apply
    const handleOpenChange = (open: boolean) => {
        if (!open) {
            // Reset to original value when closing
            if (value) {
                setInternalDateRange(value.dateRange);
                setInternalSort(value.sort);
            }
        }
        setIsOpen(open);
    };

    // Get the effective date range considering custom inputs (before apply)
    const getEffectiveDateRange = (): DateRange | null => {
        // If custom range inputs have values, use those for comparison
        if (customStartDate && customEndDate) {
            let startDateTime = inputValueToDate(customStartDate);
            let endDateTime = inputValueToDate(customEndDate);

            if (startDateTime && endDateTime) {
                // Apply time values if provided
                if (customStartTime) {
                    startDateTime = applyTimeToDate(startDateTime, customStartTime);
                } else {
                    startDateTime.setHours(0, 0, 0, 0);
                }

                if (customEndTime) {
                    endDateTime = applyTimeToDate(endDateTime, customEndTime);
                } else {
                    endDateTime.setHours(23, 59, 59, 999);
                }

                // Ensure start is before end (swap if needed)
                if (startDateTime > endDateTime) {
                    return { startDate: endDateTime, endDate: startDateTime };
                } else {
                    return { startDate: startDateTime, endDate: endDateTime };
                }
            }
        }
        // Otherwise use internalDateRange (from suggestions)
        return internalDateRange;
    };

    const isSuggestionActive = (suggestion: DateRangeSelectorSuggestion) => {
        const effectiveRange = getEffectiveDateRange();

        if (suggestion.range === null) {
            return effectiveRange === null;
        }
        if (effectiveRange === null) {
            return false;
        }
        return (
            effectiveRange.startDate.getTime() === suggestion.range.startDate.getTime() &&
            effectiveRange.endDate.getTime() === suggestion.range.endDate.getTime()
        );
    };

    const handleSuggestionClick = (suggestion: DateRangeSelectorSuggestion) => {
        setInternalDateRange(suggestion.range);
        setIsCustomRangeExpanded(false);
        // Clear custom inputs when suggestion is clicked
        setCustomStartDate("");
        setCustomStartTime("");
        setCustomEndDate("");
        setCustomEndTime("");
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        // Reset all internal state immediately
        setInternalDateRange(null);
        setInternalSort(DateRangeSortValue.NONE);
        // Clear custom inputs
        setCustomStartDate("");
        setCustomStartTime("");
        setCustomEndDate("");
        setCustomEndTime("");
        onDateRangeSelected(null);
        setIsOpen(false);
    };

    const handleCancel = () => {
        // Revert to original value
        if (value) {
            setInternalDateRange(value.dateRange);
            setInternalSort(value.sort);
            // Sync custom inputs with the value prop
            if (value.dateRange) {
                setCustomStartDate(dateToInputValue(value.dateRange.startDate));
                setCustomEndDate(dateToInputValue(value.dateRange.endDate));
                setCustomStartTime(dateToTimeValue(value.dateRange.startDate));
                setCustomEndTime(dateToTimeValue(value.dateRange.endDate));
            } else {
                setCustomStartDate("");
                setCustomStartTime("");
                setCustomEndDate("");
                setCustomEndTime("");
            }
        }
        setIsOpen(false);
    };

    const handleApply = () => {
        // Check if custom range inputs have values - use those over internalDateRange
        let dateRangeToApply = internalDateRange;

        if (customStartDate && customEndDate) {
            let startDateTime = inputValueToDate(customStartDate);
            let endDateTime = inputValueToDate(customEndDate);

            if (startDateTime && endDateTime) {
                // Apply time values if provided
                if (customStartTime) {
                    startDateTime = applyTimeToDate(startDateTime, customStartTime);
                } else {
                    startDateTime.setHours(0, 0, 0, 0);
                }

                if (customEndTime) {
                    endDateTime = applyTimeToDate(endDateTime, customEndTime);
                } else {
                    endDateTime.setHours(23, 59, 59, 999);
                }

                // Ensure start is before end (swap if needed)
                if (startDateTime > endDateTime) {
                    dateRangeToApply = { startDate: endDateTime, endDate: startDateTime };
                } else {
                    dateRangeToApply = { startDate: startDateTime, endDate: endDateTime };
                }
            }
        }

        const result = {
            dateRange: dateRangeToApply,
            sort: internalSort,
        };
        onDateRangeSelected(result);
        setIsOpen(false);
    };

    const hasFilter = getEffectiveDateRange() !== null || internalSort !== DateRangeSortValue.NONE;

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
                className={cn("w-96 p-0 border border-default flex flex-col", popoverContentClassName)}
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
                    {/* Suggestions */}
                    <div className={cn("px-2 pb-2", suggestionsContainerClassName)}>
                        <div className="grid grid-cols-3 gap-1">
                            {suggestions.map((suggestion) => (
                                <div
                                    key={suggestion.label}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    className={cn(
                                        "text-[13px] text-default cursor-pointer rounded px-3 py-2",
                                        "hover:bg-primary-50",
                                        isSuggestionActive(suggestion) &&
                                            "bg-primary-50 text-primary font-medium"
                                    )}
                                >
                                    {suggestion.label}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Custom Range */}
                    <div className="px-2 pb-2">
                        {/* Custom Range Toggle */}
                        <div
                            onClick={() => setIsCustomRangeExpanded(!isCustomRangeExpanded)}
                            className="text-[13px] text-default cursor-pointer rounded px-3 py-2 hover:bg-primary-50 flex items-center justify-between"
                        >
                            <span>Custom Range</span>
                            {isCustomRangeExpanded ? (
                                <ChevronUp className="size-3.5" />
                            ) : (
                                <ChevronDown className="size-3.5" />
                            )}
                        </div>

                        {/* Custom Range Expanded */}
                        {isCustomRangeExpanded && (
                            <div className="bg-neutral-100 border border-neutral-200 rounded p-3 space-y-2 mt-2">
                                {/* Start */}
                                <div className="space-y-0.5">
                                    <label className="text-xs text-secondary">Start</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="date"
                                            value={customStartDate}
                                            onChange={(e) => setCustomStartDate(e.target.value)}
                                            className="custom-date-picker flex-1 h-8 px-2 text-xs border border-default rounded bg-surface text-default focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        />
                                        <input
                                            type="time"
                                            value={customStartTime}
                                            onChange={(e) => setCustomStartTime(e.target.value)}
                                            className="custom-time-picker w-28 h-8 px-2 text-xs border border-default rounded bg-surface text-default focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        />
                                    </div>
                                </div>

                                <div className="border border-neutral-200" />

                                {/* End */}
                                <div className="space-y-0.5">
                                    <label className="text-xs text-secondary">End</label>
                                    <div className="flex gap-2">
                                        <input
                                            type="date"
                                            value={customEndDate}
                                            onChange={(e) => setCustomEndDate(e.target.value)}
                                            className="custom-date-picker flex-1 h-8 px-2 text-xs border border-default rounded bg-surface text-default focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        />
                                        <input
                                            type="time"
                                            value={customEndTime}
                                            onChange={(e) => setCustomEndTime(e.target.value)}
                                            className="custom-time-picker w-28 h-8 px-2 text-xs border border-default rounded bg-surface text-default focus:outline-none focus:ring-2 focus:ring-primary-400"
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sort By */}
                    <div className={cn("border-t border-default", sortContainerClassName)}>
                        <div className="px-3 pt-2 pb-2">
                            <p className="text-sm font-bold text-default">{sortLabel}</p>
                        </div>
                        <div className="px-2 pb-2 flex gap-1">
                            {[
                                { value: DateRangeSortValue.ASC, label: "Ascending", icon: mergedIcons.asc },
                                { value: DateRangeSortValue.DESC, label: "Descending", icon: mergedIcons.desc },
                                { value: DateRangeSortValue.NONE, label: "None", icon: mergedIcons.none },
                            ].map((sortOption) => {
                                const Icon = sortOption.icon;
                                return (
                                    <div
                                        key={sortOption.value}
                                        onClick={() => setInternalSort(sortOption.value)}
                                        className={cn(
                                            "text-[13px] cursor-pointer rounded px-3 py-2 flex items-center gap-2 flex-1 justify-center",
                                            "hover:bg-neutral-50",
                                            internalSort === sortOption.value &&
                                                "bg-primary-50 text-primary",
                                            internalSort !== sortOption.value && "text-default"
                                        )}
                                    >
                                        <Icon className="size-3.5" />
                                        {sortOption.label}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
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
                        <Button variant="outline" size="sm" onClick={handleCancel} className="h-7 text-xs px-3">
                            Cancel
                        </Button>
                        <Button variant="default" size="sm" onClick={handleApply} className="h-7 text-xs px-3">
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
