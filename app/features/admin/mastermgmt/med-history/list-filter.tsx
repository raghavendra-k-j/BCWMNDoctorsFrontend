"use client"

import { MedicalHistoryCategory } from "@/domain/medical-history/models/med-history-category";
import { Button } from "@/ui/components/button";
import { Checkbox } from "@/ui/components/checkbox";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { RadioGroup, RadioGroupItem } from "@/ui/components/radio/radio-group";
import { cn } from "@/ui/utils/cn";
import { Filter } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { useMedHistoryMasterListStore } from "./store";

type StatusFilterValue = "all" | "active" | "inactive";
type DisplayDefaultFilterValue = "all" | "yes" | "no";

export function MedHistoryListFilter() {
    const store = useMedHistoryMasterListStore();
    const [open, setOpen] = useState(false);

    // Local state for editing before apply
    const [categories, setCategories] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
    const [displayDefaultFilter, setDisplayDefaultFilter] = useState<DisplayDefaultFilterValue>("all");

    // Sync local state when popover opens
    useEffect(() => {
        if (open) {
            setCategories([...store.selectedCategories]);
            setStatusFilter(
                store.selectedIsActive === null
                    ? "all"
                    : store.selectedIsActive
                        ? "active"
                        : "inactive"
            );
            setDisplayDefaultFilter(
                store.selectedDisplayDefault === null
                    ? "all"
                    : store.selectedDisplayDefault
                        ? "yes"
                        : "no"
            );
        }
    }, [open, store.selectedCategories, store.selectedIsActive, store.selectedDisplayDefault]);

    const apply = () => {
        const isActiveValue: boolean | null =
            statusFilter === "all"
                ? null
                : statusFilter === "active";
        const displayDefaultValue: boolean | null =
            displayDefaultFilter === "all"
                ? null
                : displayDefaultFilter === "yes";
        store.setFilters(categories, isActiveValue, displayDefaultValue);
        setOpen(false);
    };

    const reset = () => {
        setCategories([]);
        setStatusFilter("all");
        setDisplayDefaultFilter("all");
    };

    const toggleCategory = (catValue: string) => {
        setCategories(prev =>
            prev.includes(catValue) ? prev.filter(c => c !== catValue) : [...prev, catValue]
        );
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                    <Filter className="w-4 h-4 mr-1.5" />
                    <Observer>
                        {() => {
                            const labels: string[] = [];
                            if (store.selectedCategories.length > 0) {
                                const count = store.selectedCategories.length;
                                labels.push(`${count} ${count === 1 ? "category" : "categories"}`);
                            }
                            if (store.selectedIsActive !== null) {
                                labels.push(store.selectedIsActive ? "Active" : "Inactive");
                            }
                            if (store.selectedDisplayDefault !== null) {
                                labels.push(store.selectedDisplayDefault ? "Display Yes" : "Display No");
                            }
                            return (
                                <span>
                                    {labels.length > 0 ? labels.join(" · ") : "Filter"}
                                </span>
                            );
                        }}
                    </Observer>
                </Button>
            </PopoverTrigger>

            <PopoverContent
                className="w-80 p-0"
                align="end"
            >
                {/* Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-default">
                    <span className="font-semibold text-sm text-default">Filters</span>
                </div>

                {/* Content */}
                <div className="p-4 space-y-5">
                    {/* Category Filter */}
                    <div>
                        <h4 className="text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Medical History Category
                        </h4>
                        <div className="space-y-1">
                            {MedicalHistoryCategory.values.map((cat) => (
                                <label
                                    key={cat.value}
                                    className={cn(
                                        "flex items-center gap-2.5 cursor-pointer py-1.5 px-2 -mx-2 rounded-md",
                                        "hover:bg-neutral-50 transition-colors"
                                    )}
                                >
                                    <Checkbox
                                        checked={categories.includes(cat.value)}
                                        onCheckedChange={() => toggleCategory(cat.value)}
                                    />
                                    <span className="text-sm text-default">{cat.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Status Filter */}
                    <div>
                        <h4 className="text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Status
                        </h4>
                        <RadioGroup
                            value={statusFilter}
                            onValueChange={(value) => setStatusFilter(value as StatusFilterValue)}
                            className="flex flex-row gap-4"
                        >
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="all" />
                                <span className="text-sm text-default">All</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="active" />
                                <span className="text-sm text-default">Active</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="inactive" />
                                <span className="text-sm text-default">Inactive</span>
                            </label>
                        </RadioGroup>
                    </div>

                    {/* Display Default Filter */}
                    <div>
                        <h4 className="text-xs font-semibold text-secondary uppercase tracking-wide mb-2">
                            Display Default
                        </h4>
                        <RadioGroup
                            value={displayDefaultFilter}
                            onValueChange={(value) => setDisplayDefaultFilter(value as DisplayDefaultFilterValue)}
                            className="flex flex-row gap-4"
                        >
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="all" />
                                <span className="text-sm text-default">All</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="yes" />
                                <span className="text-sm text-default">Yes</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                                <RadioGroupItem value="no" />
                                <span className="text-sm text-default">No</span>
                            </label>
                        </RadioGroup>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-default p-3 bg-neutral-50/50">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={reset}
                    >
                        Reset
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button size="sm" onClick={apply}>
                            Apply
                        </Button>
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
