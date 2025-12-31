"use client"

import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Button } from "@/ui/components/button";
import { Filter } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/ui/components/select";
import { MedicalHistoryCategory } from "@/domain/admin/medical-history-master/models";
import { useMedicalHistoryStore } from "../context";
import { useTranslation } from "react-i18next";
import { medicalHistoryNamespace } from "@/i18n/namespaces";

export function MedicalHistoryUnifiedFilter() {
    const store = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace]);
    const [open, setOpen] = useState(false);

    const [category, setCategory] = useState(store.selectedCategory);
    const [status, setStatus] = useState(store.selectedStatus);

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            setCategory(store.selectedCategory);
            setStatus(store.selectedStatus);
        }
    }, [open, store.selectedCategory, store.selectedStatus]);

    const apply = () => {
        store.updateFiltersWithoutLoad({
            category,
            status,
        });
        store.applyFilters();
        setOpen(false);
    };

    const clearAll = () => {
        setCategory("All");
        setStatus("All");
        store.updateFiltersWithoutLoad({
            category: "All",
            status: "All",
        });
        store.applyFilters();
        setOpen(false);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 h-10 border-slate-200">
                    <Filter className="w-4 h-4 text-slate-500" />
                    <Observer>
                        {() => {
                            const labels: string[] = [];
                            if (store.selectedCategory !== "All") labels.push(store.selectedCategory);
                            if (store.selectedStatus !== "All") labels.push(store.selectedStatus);
                            return (
                                <span className="text-slate-600 font-medium">
                                    {labels.length ? labels.join(" · ") : t('master.filters.label', { defaultValue: 'Filters' })}
                                </span>
                            );
                        }}
                    </Observer>
                </Button>
            </PopoverTrigger>

            <PopoverContent className="w-80 p-0 overflow-hidden shadow-xl border-slate-200" align="end">
                <div className="p-4 space-y-5">
                    <div>
                        <h4 className="font-semibold text-sm text-slate-900 mb-2">{t('master.table.category', { defaultValue: 'Category' })}</h4>
                        <Select value={category} onValueChange={setCategory}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder={t('master.filters.all_categories', { defaultValue: 'All Categories' })} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="All">{t('master.filters.all_categories', { defaultValue: 'All Categories' })}</SelectItem>
                                {Object.values(MedicalHistoryCategory).map((cat) => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <h4 className="font-semibold text-sm text-slate-900 mb-2">{t('master.table.status', { defaultValue: 'Status' })}</h4>
                        <Select value={status} onValueChange={(val) => setStatus(val as any)}>
                            <SelectTrigger className="h-10">
                                <SelectValue placeholder={t('master.filters.all_status', { defaultValue: 'All Status' })} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="All">{t('master.filters.all_status', { defaultValue: 'All Status' })}</SelectItem>
                                <SelectItem value="Active">{t('master.filters.active', { defaultValue: 'Active' })}</SelectItem>
                                <SelectItem value="Inactive">{t('master.filters.inactive', { defaultValue: 'Inactive' })}</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                <div className="flex justify-between border-t border-slate-100 p-3 bg-slate-50/50">
                    <Button variant="ghost" size="sm" onClick={clearAll} className="text-slate-500 hover:text-slate-900">
                        {t('master.filters.clear', { defaultValue: 'Clear All' })}
                    </Button>
                    <Button size="sm" onClick={apply} className="bg-blue-600 hover:bg-blue-700">
                        {t('master.filters.apply', { defaultValue: 'Apply Filters' })}
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
