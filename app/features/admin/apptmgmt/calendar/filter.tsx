import type { DateRange } from "@/core/types/date-range";
import {
    ApptDerivedPaymentStatus,
    ApptDerivedStatus,
    apptDerivedUserStatuses,
    apptPaymentDerivedStatuses,
} from "@/domain/appt/models/appt-derived-statuses";
import { apptBaseNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { cn } from "@/ui/utils/cn";
import { Filter } from "lucide-react";
import { action, makeObservable, observable, runInAction } from "mobx";
import { Observer } from "mobx-react-lite";
import React, { createContext, useContext, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

//#region Types
export interface ApptFilterResult {
    apptDateRange: DateRange | null;
    createdDateRange: DateRange | null;
    apptDerivedStatuses: ApptDerivedStatus[] | null;
    apptDerivedPaymentStatuses: ApptDerivedPaymentStatus[] | null;
}

export interface ApptFilterViewProps {
    apptDateRange: DateRange | null;
    createdDateRange: DateRange | null;
    apptDerivedStatuses: ApptDerivedStatus[];
    apptDerivedPaymentStatuses: ApptDerivedPaymentStatus[];
    onConfirm: (result: ApptFilterResult) => void;
    showApptDateRange?: boolean;
}
//#endregion

//#region Store
export class ApptFilterStore {
    // Configuration
    showApptDateRange: boolean = true;

    // Appointment Date Range
    apptFromDate: string = "";
    apptToDate: string = "";
    apptFromTime: string = "";
    apptToTime: string = "";

    // Created Date Range
    createdFromDate: string = "";
    createdToDate: string = "";

    // Status Filters
    selectedStatuses: ApptDerivedStatus[] = [];
    selectedPaymentStatuses: ApptDerivedPaymentStatus[] = [];

    constructor() {
        makeObservable(this, {
            showApptDateRange: observable,
            apptFromDate: observable,
            apptToDate: observable,
            apptFromTime: observable,
            apptToTime: observable,
            createdFromDate: observable,
            createdToDate: observable,
            selectedStatuses: observable.shallow,
            selectedPaymentStatuses: observable.shallow,
            
            setApptFromDate: action,
            setApptToDate: action,
            setApptFromTime: action,
            setApptToTime: action,
            setApptDateRange: action,
            
            setCreatedFromDate: action,
            setCreatedToDate: action,
            setCreatedDateRange: action,
            
            toggleStatus: action,
            togglePaymentStatus: action,
            initialize: action,
            clearAll: action,
        });
    }

    initialize(props: ApptFilterViewProps) {
        this.showApptDateRange = props.showApptDateRange ?? true;

        // Appointment Date Range
        if (props.apptDateRange) {
            this.apptFromDate = formatDateForInput(props.apptDateRange.startDate);
            this.apptToDate = formatDateForInput(props.apptDateRange.endDate);
            this.apptFromTime = formatTimeForInput(props.apptDateRange.startDate);
            this.apptToTime = formatTimeForInput(props.apptDateRange.endDate);
        } else {
            this.apptFromDate = "";
            this.apptToDate = "";
            this.apptFromTime = "";
            this.apptToTime = "";
        }

        // Created Date Range
        if (props.createdDateRange) {
            this.createdFromDate = formatDateForInput(props.createdDateRange.startDate);
            this.createdToDate = formatDateForInput(props.createdDateRange.endDate);
        } else {
            this.createdFromDate = "";
            this.createdToDate = "";
        }

        // Statuses
        this.selectedStatuses = [...props.apptDerivedStatuses];
        this.selectedPaymentStatuses = [...props.apptDerivedPaymentStatuses];
    }

    setApptFromDate(value: string) { this.apptFromDate = value; }
    setApptToDate(value: string) { this.apptToDate = value; }
    setApptFromTime(value: string) { this.apptFromTime = value; }
    setApptToTime(value: string) { this.apptToTime = value; }

    setApptDateRange(fromDate: string, toDate: string, fromTime: string, toTime: string) {
        this.apptFromDate = fromDate;
        this.apptToDate = toDate;
        this.apptFromTime = fromTime;
        this.apptToTime = toTime;
    }

    setCreatedFromDate(value: string) { this.createdFromDate = value; }
    setCreatedToDate(value: string) { this.createdToDate = value; }

    setCreatedDateRange(fromDate: string, toDate: string) {
        this.createdFromDate = fromDate;
        this.createdToDate = toDate;
    }

    toggleStatus(status: ApptDerivedStatus) {
        if (this.selectedStatuses.includes(status)) {
            this.selectedStatuses = this.selectedStatuses.filter((s) => s !== status);
        } else {
            this.selectedStatuses = [...this.selectedStatuses, status];
        }
    }

    togglePaymentStatus(status: ApptDerivedPaymentStatus) {
        if (this.selectedPaymentStatuses.includes(status)) {
            this.selectedPaymentStatuses = this.selectedPaymentStatuses.filter((s) => s !== status);
        } else {
            this.selectedPaymentStatuses = [...this.selectedPaymentStatuses, status];
        }
    }

    clearAll() {
        this.apptFromDate = "";
        this.apptToDate = "";
        this.apptFromTime = "";
        this.apptToTime = "";
        this.createdFromDate = "";
        this.createdToDate = "";
        this.selectedStatuses = [];
        this.selectedPaymentStatuses = [];
    }

    getResult(): ApptFilterResult {
        const apptStart = buildDateTime(this.apptFromDate, this.apptFromTime);
        const apptEnd = buildDateTime(this.apptToDate, this.apptToTime);
        const apptDateRange = (apptStart && apptEnd) ? { startDate: apptStart, endDate: apptEnd } : null;

        const createdStart = buildDateOnly(this.createdFromDate);
        const createdEnd = buildDateOnly(this.createdToDate);
        const createdDateRange = (createdStart && createdEnd) ? { startDate: createdStart, endDate: createdEnd } : null;

        return {
            apptDateRange,
            createdDateRange,
            apptDerivedStatuses: this.selectedStatuses.length > 0 ? this.selectedStatuses : null,
            apptDerivedPaymentStatuses: this.selectedPaymentStatuses.length > 0 ? this.selectedPaymentStatuses : null,
        };
    }

    get hasActiveFilters(): boolean {
        return (
            this.apptFromDate !== "" ||
            this.apptToDate !== "" ||
            this.createdFromDate !== "" ||
            this.createdToDate !== "" ||
            this.selectedStatuses.length > 0 ||
            this.selectedPaymentStatuses.length > 0
        );
    }
}
//#endregion

//#region Context
export const ApptFilterContext = createContext<ApptFilterStore | null>(null);

export function useApptFilterContext(): ApptFilterStore {
    const context = useContext(ApptFilterContext);
    if (!context) {
        throw new Error("useApptFilterContext must be used within an ApptFilterContext.Provider");
    }
    return context;
}
//#endregion

//#region Helper Functions
function buildDateTime(dateStr: string, timeStr: string): Date | null {
    if (!dateStr) return null;
    if (!timeStr) return new Date(dateStr);
    return new Date(`${dateStr}T${timeStr}:00`);
}

function buildDateOnly(dateStr: string): Date | null {
    if (!dateStr) return null;
    return new Date(dateStr);
}

function formatDateForInput(date: Date | null | undefined): string {
    if (!date) return "";
    return date.toISOString().split("T")[0];
}

function formatTimeForInput(date: Date | null | undefined): string {
    if (!date) return "";
    // If it's 00:00:00, return 00:00. This is just slice.
    return date.toTimeString().slice(0, 5);
}
//#endregion

//#region Sub-Components
type DatePreset = "today" | "tomorrow" | "thisWeek" | "custom" | null;

interface DateRangeFilterProps {
    title: string;
    fromDate: string;
    toDate: string;
    fromTime?: string;
    toTime?: string;
    showTime?: boolean;
    onFromDateChange: (date: string) => void;
    onToDateChange: (date: string) => void;
    onFromTimeChange?: (time: string) => void;
    onToTimeChange?: (time: string) => void;
    onRangeChange: (fromDate: string, toDate: string, fromTime?: string, toTime?: string) => void;
}

function DateRangeFilter({
    title,
    fromDate,
    toDate,
    fromTime,
    toTime,
    showTime = false,
    onFromDateChange,
    onToDateChange,
    onFromTimeChange,
    onToTimeChange,
    onRangeChange
}: DateRangeFilterProps) {
    const { t } = useTranslation(apptBaseNamespace);
    const [activePreset, setActivePreset] = useState<DatePreset>(null);

    // Initialize preset based on values
    React.useEffect(() => {
        if (!fromDate && !toDate) {
            setActivePreset("custom"); // Default to custom/empty view
            return;
        }

        const today = new Date();
        const start = new Date(fromDate);
        const end = new Date(toDate);
        
        // Helper to check same day
        const isSameDay = (d1: Date, d2: Date) => 
            d1.getDate() === d2.getDate() && 
            d1.getMonth() === d2.getMonth() && 
            d1.getFullYear() === d2.getFullYear();

        // Check Today
        if (isSameDay(start, today) && isSameDay(end, today)) {
            setActivePreset("today");
            return;
        }

        // Check Tomorrow
        const tmr = new Date(today);
        tmr.setDate(tmr.getDate() + 1);
        if (isSameDay(start, tmr) && isSameDay(end, tmr)) {
            setActivePreset("tomorrow");
            return;
        }
        
        // Check This Week (Monday start)
        const day = today.getDay();
        const diffToMonday = today.getDate() - day + (day === 0 ? -6 : 1);
        const weekStart = new Date(today);
        weekStart.setDate(diffToMonday);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);

        if (isSameDay(start, weekStart) && isSameDay(end, weekEnd)) {
            setActivePreset("thisWeek");
            return;
        }

        setActivePreset("custom");
    }, [fromDate, toDate]);

    const handlePresetClick = (preset: "today" | "tomorrow" | "thisWeek" | "custom") => {
        setActivePreset(preset);
        
        if (preset === "custom") {
            // Just switch view, don't change values unless we want to clear?
            // Usually keeping existing values is better UX so user can tweak.
            return;
        }

        const today = new Date();
        let start = new Date();
        let end = new Date();
        let sTime = "";
        let eTime = "";

        if (preset === "today") {
            start = today;
            end = today;
            if (showTime) { sTime = "00:00"; eTime = "23:59"; }
        } else if (preset === "tomorrow") {
            const tmr = new Date(today);
            tmr.setDate(tmr.getDate() + 1);
            start = tmr;
            end = tmr;
            if (showTime) { sTime = "00:00"; eTime = "23:59"; }
        } else if (preset === "thisWeek") {
            const day = today.getDay();
            const diffToMonday = today.getDate() - day + (day === 0 ? -6 : 1);
            start = new Date(today.setDate(diffToMonday));
            
            const endWeek = new Date(start);
            endWeek.setDate(start.getDate() + 6);
            end = endWeek;
            
            if (showTime) { sTime = "00:00"; eTime = "23:59"; }
        }

        const sDateStr = formatDateForInput(start);
        const eDateStr = formatDateForInput(end);

        onRangeChange(sDateStr, eDateStr, sTime, eTime);
    };

    const handleManualChange = (type: "from" | "to" | "fromTime" | "toTime", value: string) => {
        if (type === "from") {
            onFromDateChange(value);
            // Smart Default: If ToDate is empty, auto-fill it with FromDate
            if (!toDate) {
                onToDateChange(value);
            }
            // Smart Default: If times are empty, set to full day range
            if (showTime && onFromTimeChange && onToTimeChange) {
                if (!fromTime) onFromTimeChange("00:00");
                if (!toTime) onToTimeChange("23:59");
            }
        } 
        else if (type === "to") {
            onToDateChange(value);
            // Smart Default: Ensure end time is set
            if (showTime && onToTimeChange && !toTime) {
                onToTimeChange("23:59");
            }
        }
        else if (type === "fromTime" && onFromTimeChange) {
            onFromTimeChange(value);
        }
        else if (type === "toTime" && onToTimeChange) {
            onToTimeChange(value);
        }
    };

    return (
        <div>
            <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
            </div>
            
            {/* Presets */}
            <div className="flex flex-wrap gap-1.5 mb-2">
                {(["today", "tomorrow", "thisWeek", "custom"] as const).map((preset) => (
                    <Button
                        key={preset}
                        variant="secondary"
                        size="sm"
                        className={cn(
                            "h-6 px-2.5 text-[11px] font-medium rounded-full bg-neutral-100 text-neutral-600 hover:bg-neutral-200 border border-transparent",
                            activePreset === preset && "bg-primary-100 text-primary-700 border-primary-200 hover:bg-primary-100"
                        )}
                        onClick={() => handlePresetClick(preset)}
                    >
                        {t(`filter.presets.${preset}`)}
                    </Button>
                ))}
            </div>

            {/* Inputs - Show only if Custom is selected */}
            {activePreset === "custom" && (
                <div className="grid grid-cols-2 gap-2 animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="space-y-1">
                        <label className="text-[11px] font-medium text-neutral-700">{t("filter.fromDate")}</label>
                        <Input
                            type="date"
                            value={fromDate}
                            onChange={(e) => handleManualChange("from", e.target.value)}
                            className="h-8 text-xs"
                        />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[11px] font-medium text-neutral-700">{t("filter.toDate")}</label>
                        <Input
                            type="date"
                            value={toDate}
                            onChange={(e) => handleManualChange("to", e.target.value)}
                            className="h-8 text-xs"
                        />
                    </div>
                    {showTime && onFromTimeChange && onToTimeChange && (
                        <>
                            <div className="space-y-1">
                                <label className="text-[11px] font-medium text-neutral-700">{t("filter.fromTime")}</label>
                                <Input
                                    type="time"
                                    value={fromTime ?? ""}
                                    onChange={(e) => handleManualChange("fromTime", e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-[11px] font-medium text-neutral-700">{t("filter.toTime")}</label>
                                <Input
                                    type="time"
                                    value={toTime ?? ""}
                                    onChange={(e) => handleManualChange("toTime", e.target.value)}
                                    className="h-8 text-xs"
                                />
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

function ApptStatusFilter() {
    const store = useApptFilterContext();
    const { t } = useTranslation(apptBaseNamespace);
    const allStatuses = Object.values(ApptDerivedStatus);

    return (
        <Observer>
            {() => (
                <div>
                    <h4 className="font-semibold text-xs text-neutral-900 mb-2 uppercase tracking-wide opacity-80">{t("filter.status")}</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {allStatuses.map((status) => (
                            <label key={status} className="flex items-center gap-2 cursor-pointer group hover:bg-neutral-50 p-1 rounded-sm -ml-1">
                                <Checkbox
                                    checked={store.selectedStatuses.includes(status)}
                                    onCheckedChange={() => store.toggleStatus(status)}
                                    className="size-3.5 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                />
                                <span className="text-[13px] text-neutral-700 group-hover:text-neutral-900 transition-colors truncate">
                                    {apptDerivedUserStatuses[status]}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </Observer>
    );
}

function PaymentStatusFilter() {
    const store = useApptFilterContext();
    const { t } = useTranslation(apptBaseNamespace);
    const allPaymentStatuses = Object.values(ApptDerivedPaymentStatus);

    return (
        <Observer>
            {() => (
                <div>
                    <h4 className="font-semibold text-xs text-neutral-900 mb-2 uppercase tracking-wide opacity-80">{t("filter.paymentStatus")}</h4>
                    <div className="grid grid-cols-2 gap-2">
                        {allPaymentStatuses.map((status) => (
                            <label key={status} className="flex items-center gap-2 cursor-pointer group hover:bg-neutral-50 p-1 rounded-sm -ml-1">
                                <Checkbox
                                    checked={store.selectedPaymentStatuses.includes(status)}
                                    onCheckedChange={() => store.togglePaymentStatus(status)}
                                    className="size-3.5 data-[state=checked]:bg-primary-500 data-[state=checked]:border-primary-500"
                                />
                                <span className="text-[13px] text-neutral-700 group-hover:text-neutral-900 transition-colors truncate">
                                    {apptPaymentDerivedStatuses[status]}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </Observer>
    );
}

function FilterContent() {
    const store = useApptFilterContext();
    const { t } = useTranslation(apptBaseNamespace);

    return (
        <Observer>
            {() => (
                <div className="max-h-[calc(100vh-200px)] overflow-y-auto p-4 space-y-5 scrollbar-thin scrollbar-thumb-gray-200">
                    {/* Appointment Date & Time Range */}
                    {store.showApptDateRange && (
                        <DateRangeFilter
                            title={t("filter.apptDateAndTime")}
                            fromDate={store.apptFromDate}
                            toDate={store.apptToDate}
                            fromTime={store.apptFromTime}
                            toTime={store.apptToTime}
                            showTime={true}
                            onFromDateChange={(v) => store.setApptFromDate(v)}
                            onToDateChange={(v) => store.setApptToDate(v)}
                            onFromTimeChange={(v) => store.setApptFromTime(v)}
                            onToTimeChange={(v) => store.setApptToTime(v)}
                            onRangeChange={(fd, td, ft, tt) => store.setApptDateRange(fd, td, ft || "00:00", tt || "23:59")}
                        />
                    )}

                    {/* Status Filters Section - Responsive Layout */}
                    <div className="@container">
                        <div className="grid grid-cols-1 @sm:grid-cols-2 gap-4">
                            {/* Appointment Status */}
                            <ApptStatusFilter />

                            {/* Payment Status */}
                            <PaymentStatusFilter />
                        </div>
                    </div>

                    {/* Created Date Range */}
                    <DateRangeFilter
                        title={t("filter.createdDate")}
                        fromDate={store.createdFromDate}
                        toDate={store.createdToDate}
                        showTime={false}
                        onFromDateChange={(v) => store.setCreatedFromDate(v)}
                        onToDateChange={(v) => store.setCreatedToDate(v)}
                        onRangeChange={(fd, td) => store.setCreatedDateRange(fd, td)}
                    />
                </div>
            )}
        </Observer>
    );
}

interface FilterFooterProps {
    onClearAll: () => void;
    onConfirm: () => void;
}

function FilterFooter({ onClearAll, onConfirm }: FilterFooterProps) {
    const { t } = useTranslation(apptBaseNamespace);
    return (
        <div className="flex justify-between items-center border-t border-neutral-200 px-4 py-3 bg-neutral-50/50 sticky bottom-0 z-10 backdrop-blur-sm">
            <Button
                variant="ghost"
                size="sm"
                onClick={onClearAll}
                className="text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100"
            >
                {t("filter.clearAll")}
            </Button>
            <Button size="sm" onClick={onConfirm} className="bg-primary-600 hover:bg-primary-700 text-white shadow-sm">
                {t("filter.apply")}
            </Button>
        </div>
    );
}

const FilterHeader = React.forwardRef<HTMLButtonElement, React.ComponentPropsWithoutRef<typeof Button>>(
    (props, ref) => {
        const store = useApptFilterContext();
        const { t } = useTranslation(apptBaseNamespace);

        return (
            <Button ref={ref} variant="outline" className="flex items-center gap-2 bg-white border-neutral-300 hover:bg-neutral-50 shadow-sm transition-all" {...props}>
                <Filter size={15} className="text-neutral-500" />
                <Observer>
                    {() => {
                        const labels: string[] = [];
                        if (store.apptFromDate || store.apptToDate) labels.push(t("filter.apptDateLabel"));
                        if (store.createdFromDate || store.createdToDate) labels.push(t("filter.createdLabel"));
                        if (store.selectedStatuses.length) labels.push(t("filter.statusCount", { count: store.selectedStatuses.length }));
                        if (store.selectedPaymentStatuses.length) labels.push(t("filter.paymentCount", { count: store.selectedPaymentStatuses.length }));

                        return (
                            <span className="font-medium text-neutral-700">
                                {labels.length ? labels.join(" · ") : t("filter.filters")}
                            </span>
                        );
                    }}
                </Observer>
            </Button>
        );
    }
);
FilterHeader.displayName = "FilterHeader";
//#endregion

//#region Main View Component
export function ApptFilterView(props: ApptFilterViewProps) {
    const [open, setOpen] = useState(false);

    const store = useMemo(() => new ApptFilterStore(), []);

    // Initialize store when popover opens
    const handleOpenChange = (isOpen: boolean) => {
        if (isOpen) {
            runInAction(() => store.initialize(props));
        }
        setOpen(isOpen);
    };

    const handleConfirm = () => {
        props.onConfirm(store.getResult());
        setOpen(false);
    };

    const handleClearAll = () => {
        store.clearAll();
        props.onConfirm(store.getResult());
        setOpen(false);
    };

    return (
        <ApptFilterContext.Provider value={store}>
            <Popover open={open} onOpenChange={handleOpenChange}>
                <PopoverTrigger asChild>
                    <FilterHeader />
                </PopoverTrigger>
                <PopoverContent className="w-[90vw] sm:w-[500px] p-0 overflow-hidden rounded-xl border border-neutral-200 shadow-xl" align="end">
                    <FilterContent />
                    <FilterFooter onClearAll={handleClearAll} onConfirm={handleConfirm} />
                </PopoverContent>
            </Popover>
        </ApptFilterContext.Provider>
    );
}
//#endregion