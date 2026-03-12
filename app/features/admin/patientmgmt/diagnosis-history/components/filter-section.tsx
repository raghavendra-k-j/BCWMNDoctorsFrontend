import React, { memo } from 'react';
import { SearchInput } from '@/ui/components/search-input/search-input';
import { FilterCard } from '@/ui/components/filter/card';
import { CheckboxItem } from '@/ui/components/checkbox/checkbox';
import { FILTER_OPTIONS } from '../constants';
import type { FilterSectionProps } from '../types';
import { FilterSection as FilterCategory } from '@/features/common/advance-filter/filter-section';


/**
 * Filter section component
 * Provides search input and status filter functionality
 */
export const FilterSection = memo((props: FilterSectionProps) => {
    const currentFilterLabel =
        props.filterStatus === 'all'
            ? 'Filter Status'
            : `Status: ${FILTER_OPTIONS.find(o => o.value === props.filterStatus)?.label}`;

    return (
        <div className="flex flex-col gap-3 mb-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search Input */}
            <div className="flex-1 lg:max-w-md">
                <SearchInput
                    placeholder="Search by diagnosis…"
                    value={props.searchTerm}
                    onTextChanged={props.onSearchChange}
                />
            </div>

            {/* Filter Card */}
            <FilterCard
                open={props.isFilterOpen}
                onOpenChange={props.onFilterOpenChange}
                activeFiltersCount={props.filterStatus !== 'all' ? 1 : 0}
                onApply={props.onApplyFilter}
                width="w-56"
                onClear={props.onClearFilter}
            >
                <FilterCategory
                    label="Filter by Status"
                    count={props.filterStatus !== 'all' ? 1 : 0}
                >
                    <div className="space-y-2">
                        {FILTER_OPTIONS.map(({ value, label }) => (
                            <CheckboxItem
                                key={value}
                                id={`status-${value}`}
                                label={label}
                                checked={props.tempFilterStatus === value}
                                onCheckedChange={(checked) => {
                                    if (checked) props.onTempFilterChange(value);
                                }}
                            />
                        ))}
                    </div>
                </FilterCategory>
            </FilterCard>
        </div>
    );
});
FilterSection.displayName = 'FilterSection';