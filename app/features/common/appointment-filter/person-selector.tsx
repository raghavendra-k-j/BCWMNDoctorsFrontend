import React, { useMemo } from "react";
import { AsyncMultipleSelectList, AsyncMultipleSelectListItem } from "../advance-filter/list-selector";
import { Button } from "@/ui/components/button";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { TooltipView } from "@/ui/components/tooltip/tooltip";

import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

export interface PersonSelectorProps<T> {
    title: string;
    placeholder: string;
    loadOptions: (query: string) => Promise<T[]>;
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
    getKey: (item: T) => string;
    getLabel: (item: T) => string;
    getSecondaryLabel?: (item: T) => string;
    displayMode?: 'list' | 'count';
    pagination?: {
        currentPage: number;
        pageSize: number;
        totalItems: number;
        onPageChange: (page: number) => void;
        onPageSizeChange: (size: number) => void;
    };
    labelCache?: Record<string, string>;
    onLabelsLoaded?: (labels: Record<string, string>) => void;
    maxSelection?: number;
    limitErrorMessage?: string;
    initialMessage?: string;
    className?: string;
    countLabel?: string;
}

export function PersonSelector<T>({
    title,
    placeholder,
    loadOptions,
    selectedIds,
    onSelectionChange,
    getKey,
    getLabel,
    getSecondaryLabel,
    displayMode = 'list',
    pagination,
    labelCache: externalLabelCache,
    onLabelsLoaded,
    maxSelection,
    limitErrorMessage,
    initialMessage,
    className,
    countLabel = "selected",
}: PersonSelectorProps<T>) {
    const localLabelCacheRef = React.useRef<Record<string, string>>({});
    const effectiveLabelCache = { ...localLabelCacheRef.current, ...externalLabelCache };
    const selectedKeysSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    const handleDataLoaded = (items: T[]) => {
        const newLabels: Record<string, string> = {};
        items.forEach(item => {
            newLabels[getKey(item)] = getLabel(item);
        });
        localLabelCacheRef.current = { ...localLabelCacheRef.current, ...newLabels };
        onLabelsLoaded?.(newLabels);
    };

    return (
        <TooltipView
            trigger={
                <div className="w-full h-full">
                    <AsyncMultipleSelectList<T>
                        loadOptions={loadOptions}
                        selectedOptionKeys={selectedKeysSet}
                        onSelectionChange={(keys) => onSelectionChange(Array.from(keys) as string[])}
                        keyExtractor={getKey}
                        searchKey={getLabel}
                        heading={title}
                        searchPlaceholder={placeholder}
                        currentPage={pagination?.currentPage}
                        pageSize={pagination?.pageSize}
                        onDataLoaded={handleDataLoaded}
                        maxSelection={maxSelection}
                        limitErrorMessage={limitErrorMessage}
                        initialMessage={initialMessage}
                        /* footer={
                            pagination ? (
                                <DataTableFooterMobile
                                    currentPage={pagination.currentPage + 1}
                                    pageSize={pagination.pageSize}
                                    totalItems={pagination.totalItems}
                                    onPageChange={(page) => pagination.onPageChange(page - 1)}
                                    onPageSizeChange={pagination.onPageSizeChange}
                                />
                            ) : null
                        } */
                        trigger={
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-between font-normal h-auto py-2 px-3 min-h-[40px] items-start whitespace-normal min-w-0",
                                    selectedIds.length > 0 ? "border-primary ring-1 ring-primary/20" : "border-default",
                                    className
                                )}
                            >
                                <div className="flex flex-wrap min-w-0 gap-1.5 items-center">
                                    {selectedIds.length === 0 ? (
                                        <span className="text-secondary py-0.5 truncate min-w-0">{placeholder}</span>
                                    ) : displayMode === 'count' ? (
                                        <span className="text-primary font-medium py-0.5">{selectedIds.length} {countLabel}</span>
                                    ) : (
                                        selectedIds.map(id => (
                                            <span
                                                key={id}
                                                className="bg-primary/10 text-primary pl-2 pr-1 py-0.5 rounded-md text-[11px] font-medium flex items-center gap-1 border border-primary/20 hover:bg-primary/20 transition-colors"
                                            >
                                                <span className="max-w-[150px] truncate">
                                                    {effectiveLabelCache[id] || "Selected"}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onSelectionChange(selectedIds.filter(sid => sid !== id));
                                                    }}
                                                    className="hover:bg-primary/30 rounded-full p-0.5 transition-colors shrink-0"
                                                >
                                                    <X size={12} strokeWidth={2.5} />
                                                </button>
                                            </span>
                                        ))
                                    )}
                                </div>
                                <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-2 mt-1.5" />
                            </Button>
                        }
                        itemRenderer={(item, isSelected, toggle) => (
                            <AsyncMultipleSelectListItem
                                key={getKey(item)}
                                label={getLabel(item)}
                                secondaryLabel={getSecondaryLabel?.(item)}
                                isSelected={isSelected}
                                onToggle={toggle}
                            />
                        )}
                    />
                </div>
            }
            content={placeholder}
        />
    );
}
