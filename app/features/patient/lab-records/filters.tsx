// features/patient/lab-records/filters.tsx
import { useState, useEffect } from "react";
import { Input } from "@/ui/components/input";
import { usePatientLabRecordsStore } from "./store";
import { validateDateFilterRange } from "@/domain/validation/date-filter-validations";
import { FieldError } from "@/ui/components/field/field";
import { errorToast } from "@/ui/components/toast";
import { FilterSection } from "@/features/common/advance-filter/filter-section";
import { FilterCard } from "@/ui/components/filter/card";

type Props = {
  includeSearch?: boolean;
};

export function UnifiedLabRecordsFilterPopover({ includeSearch = false }: Props) {
  const store = usePatientLabRecordsStore();

  const [open, setOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dateError, setDateError] = useState<string | null>(null);

  // validate dates whenever they change
  useEffect(() => {
    const start = fromDate ? new Date(fromDate) : null;
    const end = toDate ? new Date(toDate) : null;
    setDateError(validateDateFilterRange(start, end));
  }, [fromDate, toDate]);

  // sync local state when popover opens
  useEffect(() => {
    if (open) {
      setLocalSearch(store.searchQuery);
      setSelectedLocations([...store.locationFilter]);

      const dr = store.dateRangeFilter;
      setFromDate(dr?.startDate ? dr.startDate.toISOString().split("T")[0] : "");
      setToDate(dr?.endDate ? dr.endDate.toISOString().split("T")[0] : "");
    }
  }, [open]);

  const apply = () => {
    if (dateError) {
      errorToast("Please fix validation errors before applying filters");
      return;
    }

    // Build date range
    const start = fromDate ? new Date(fromDate) : null;
    const end = toDate ? new Date(toDate) : null;
    const dateRange = (start || end) ? {
      startDate: start,
      endDate: end,
    } : null;

    // Update all filters at once WITHOUT triggering individual loads
    store.updateFiltersWithoutLoad({
      searchQuery: includeSearch ? localSearch : store.searchQuery,
      locationFilter: selectedLocations,
      dateRangeFilter: dateRange,
    });

    // Now trigger a SINGLE request with all filters applied
    store.applyFilters();

    setOpen(false);
  };

  const clearAll = () => {
    // Clear local state
    setLocalSearch("");
    setSelectedLocations([]);
    setFromDate("");
    setToDate("");

    // Update store and trigger single request
    store.updateFiltersWithoutLoad({
      searchQuery: "",
      locationFilter: [],
      dateRangeFilter: null,
    });
    store.applyFilters();

    setOpen(false);
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (store.searchQuery) count++;
    if (store.locationFilter.length > 0) count++;
    if (store.dateRangeFilter) count++;
    return count;
  };

  return (
    <FilterCard
      open={open}
      onOpenChange={setOpen}
      activeFiltersCount={getActiveFiltersCount()}
      onApply={apply}
      onClear={clearAll}
      width="w-80"
    >
      {includeSearch && (
        <FilterSection label="Search" count={localSearch ? 1 : 0}>
          <Input
            placeholder="Search lab records..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </FilterSection>
      )}

      {/* Date Range */}
      <FilterSection
        label="Date Range"
        count={(fromDate || toDate) ? 1 : 0}
      >
        <div className="grid grid-cols-2 gap-3 mb-2">
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">
              Start Date
            </label>
            <Input
              type="date"
              className="text-sm h-9"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 mb-1.5 block">
              End Date
            </label>
            <Input
              type="date"
              className="text-sm h-9"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>
        </div>
        {dateError && <FieldError>{dateError}</FieldError>}
      </FilterSection>

      {/* Location Filter */}

    </FilterCard>
  );
}