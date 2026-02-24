import React, { useMemo } from "react";
import { AsyncMultipleSelectList, AsyncMultipleSelectListItem } from "../advance-filter/list-selector";
import { Button } from "@/ui/components/button";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/ui/utils/cn";

import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

export interface PersonSelectorProps<T> {
    title: string;
    placeholder: string;
    loadOptions: (query: string) => Promise<T[]>;
    selectedIds: string[];
    onSelectionChange: (ids: string[]) => void;
    getKey: (item: T) => string;
    getLabel: (item: T) => string;
    pagination?: {
        currentPage: number;
        pageSize: number;
        totalItems: number;
        onPageChange: (page: number) => void;
        onPageSizeChange: (size: number) => void;
    };
}

export function PersonSelector<T>({
    title,
    placeholder,
    loadOptions,
    selectedIds,
    onSelectionChange,
    getKey,
    getLabel,
    pagination,
}: PersonSelectorProps<T>) {
    const selectedKeysSet = useMemo(() => new Set(selectedIds), [selectedIds]);

    return (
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
            footer={
                pagination ? (
                    <DataTableFooterMobile
                        currentPage={pagination.currentPage + 1}
                        pageSize={pagination.pageSize}
                        totalItems={pagination.totalItems}
                        onPageChange={(page) => pagination.onPageChange(page - 1)}
                        onPageSizeChange={pagination.onPageSizeChange}
                    />
                ) : null
            }
            trigger={
                <Button
                    variant="outline"
                    className={cn(
                        "w-full justify-between font-normal h-auto py-2 px-3 min-h-[40px]",
                        selectedIds.length > 0 ? "border-primary ring-1 ring-primary/20" : "border-default"
                    )}
                >
                    <div className="flex flex-wrap gap-1 items-center overflow-hidden">
                        {selectedIds.length === 0 ? (
                            <span className="text-secondary">{placeholder}</span>
                        ) : (
                            <div className="flex flex-wrap gap-1">
                                <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs font-medium">
                                    {selectedIds.length} Selected
                                </span>
                            </div>
                        )}
                    </div>
                    <ChevronDown className="h-4 w-4 shrink-0 opacity-50 ml-2" />
                </Button>
            }
            itemRenderer={(item, isSelected, toggle) => (
                <AsyncMultipleSelectListItem
                    key={getKey(item)}
                    label={getLabel(item)}
                    isSelected={isSelected}
                    onToggle={toggle}
                />
            )}
        />
    );
}
