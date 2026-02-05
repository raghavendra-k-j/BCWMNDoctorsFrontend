import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Filter } from "lucide-react";
import { Input } from "@/ui/components/input";
import { useVisitListStore } from "../context";
import { useTranslation } from "react-i18next";
import { gynecologyNamespace } from "@/i18n/namespaces";
import { FilterConsultationMode, FilterSeenBy } from "@/domain/common/models/gyanerecord";

export function GynacFilter() {
    const store = useVisitListStore();
    const { t } = useTranslation(gynecologyNamespace);

    const [open, setOpen] = useState(false);

    // Local state for filters to apply only on "Apply"
    const [selectedVisitType, setSelectedVisitType] = useState<string>("");
    const [dateFrom, setDateFrom] = useState<string>("");
    const [dateTo, setDateTo] = useState<string>("");

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            setSelectedVisitType(store.filterVisitType || "");
            setDateFrom(store.filterDateFrom || "");
            setDateTo(store.filterDateTo || "");
        }
    }, [open, store.filterVisitType, store.filterSeenBy, store.filterDateFrom, store.filterDateTo]);

    const apply = () => {
        store.setFilterVisitType(selectedVisitType);
        store.setFilterDateRange(dateFrom, dateTo);
        store.applyFilters();
        setOpen(false);
    };

    const clearAll = () => {
        setSelectedVisitType("");
        setDateFrom("");
        setDateTo("");
        store.clearFilters();
        store.applyFilters();
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2">
                    <Filter size={16} />
                    <Observer>
                        {() => {
                            const parts = [];
                            if (store.filterVisitType) parts.push(t("filter.consultation.mode").toLowerCase());
                            if (store.filterSeenBy) parts.push(t("filter.seen.by").toLowerCase());
                            if (store.filterDateFrom || store.filterDateTo) parts.push(t("filter.date.range").toLowerCase());
                            return <span>{parts.length ? parts.join(" · ") : "Filters"}</span>;
                        }}
                    </Observer>
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-80 p-0 overflow-hidden" align="end">
                {/* Scrollable Body */}
                <div className="max-h-[350px] overflow-y-auto p-4 space-y-6">
                    {/* DATE RANGE */}
                    <div>
                        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("filter.date.range")}</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-medium text-gray-500 mb-1.5 block">Date From</label>
                                <Input
                                    type="date"
                                    className="text-sm h-9"
                                    value={dateFrom}
                                    onChange={(e) => setDateFrom(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="text-xs font-medium text-gray-500 mb-1.5 block">Date To</label>
                                <Input
                                    type="date"
                                    className="text-sm h-9"
                                    value={dateTo}
                                    onChange={(e) => setDateTo(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Consultation Mode */}
                    <div>
                        <h4 className="font-medium text-sm mb-2">{t("filter.consultation.mode")}</h4>
                        <div className="space-y-2">
                            {FilterConsultationMode.values.map((mode) => (
                                <label key={mode.value} className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-1 rounded transition-colors">
                                    <Checkbox
                                        checked={selectedVisitType === mode.value}
                                        onCheckedChange={(checked) => setSelectedVisitType(checked ? mode.value : "")}
                                    />
                                    <span className="text-sm text-gray-700">{mode.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>



                </div>

                {/* FIXED FOOTER */}
                <div className="flex justify-between border-t p-3 bg-white sticky bottom-0">
                    <Button variant="ghost" size="sm" onClick={clearAll}>
                        {t("filter.clear.all")}
                    </Button>
                    <Button size="sm" onClick={apply}>
                        {t("filter.apply")}
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
