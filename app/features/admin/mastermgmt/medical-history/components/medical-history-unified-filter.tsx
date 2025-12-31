"use client"

import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Button } from "@/ui/components/button";
import { Filter } from "lucide-react";
import { Checkbox } from "@/ui/components/checkbox";
import { MedicalHistoryCategory } from "@/domain/admin/medical-history-master/models";
import { useMedicalHistoryStore } from "../context";
import { useTranslation } from "react-i18next";
import { medicalHistoryNamespace } from "@/i18n/namespaces";

export function MedicalHistoryUnifiedFilter() {
    const store = useMedicalHistoryStore();
    const { t } = useTranslation([medicalHistoryNamespace]);
    const [open, setOpen] = useState(false);

    const [categories, setCategories] = useState<string[]>(store.selectedCategories);
    const [statuses, setStatuses] = useState<('Active' | 'Inactive')[]>(store.selectedStatuses);

    // Sync state when popover opens
    useEffect(() => {
        if (open) {
            setCategories([...store.selectedCategories]);
            setStatuses([...store.selectedStatuses]);
        }
    }, [open, store.selectedCategories, store.selectedStatuses]);

    const apply = () => {
        store.updateFiltersWithoutLoad({
            categories,
            statuses,
        });
        store.applyFilters();
        setOpen(false);
    };

    const clearAll = () => {
        setCategories([]);
        setStatuses([]);
        store.updateFiltersWithoutLoad({
            categories: [],
            statuses: [],
        });
        store.applyFilters();
        setOpen(false);
    };

    const toggleCategory = (cat: string) => {
        setCategories(prev =>
            prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
        );
    };

    const toggleStatus = (stat: 'Active' | 'Inactive') => {
        setStatuses(prev =>
            prev.includes(stat) ? prev.filter(s => s !== stat) : [...prev, stat]
        );
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" className="flex items-center gap-2 h-10 border-slate-200">
                    <Filter className="w-4 h-4 text-slate-500" />
                    <Observer>
                        {() => {
                            const labels: string[] = [];
                            if (store.selectedCategories.length) labels.push(`${store.selectedCategories.length} cat`);
                            if (store.selectedStatuses.length) labels.push(`${store.selectedStatuses.length} status`);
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
                <div className="p-4 space-y-6 max-h-[400px] overflow-y-auto">
                    <div>
                        <h4 className="font-medium text-sm mb-1">{t('master.table.category', { defaultValue: 'Category' })}</h4>
                        <div className="space-y-2">
                            {Object.values(MedicalHistoryCategory).map((cat) => (
                                <label key={cat} className="flex items-center gap-2 cursor-pointer -1">
                                    <Checkbox
                                        checked={categories.includes(cat)}
                                        onCheckedChange={() => toggleCategory(cat)}
                                    />
                                    <span className="text-sm">{cat}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h4 className="font-medium text-sm mb-1">{t('master.table.status', { defaultValue: 'Status' })}</h4>
                        <div className="space-y-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <Checkbox
                                    checked={statuses.includes('Active')}
                                    onCheckedChange={() => toggleStatus('Active')}
                                />
                                <span className="text-sm">{t('master.filters.active', { defaultValue: 'Active' })}</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer ">
                                <Checkbox
                                    checked={statuses.includes('Inactive')}
                                    onCheckedChange={() => toggleStatus('Inactive')}
                                />
                                <span className="text-sm">{t('master.filters.inactive', { defaultValue: 'Inactive' })}</span>
                            </label>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between border-t border-slate-100 p-3 bg-slate-50/50">
                    <Button variant="ghost" size="sm" onClick={clearAll} className="text-slate-500 hover:text-slate-900 font-medium">
                        {t('master.filters.clear', { defaultValue: 'Clear All' })}
                    </Button>
                    <Button size="sm" onClick={apply} className="font-medium px-4">
                        {t('master.filters.apply', { defaultValue: 'Apply' })}
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
