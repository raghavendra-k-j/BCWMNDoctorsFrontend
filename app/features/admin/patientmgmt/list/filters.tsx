import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Checkbox } from "@/ui/components/checkbox";
import { Input } from "@/ui/components/input";
import { usePatientListStore } from "./store";
import { FilterCard } from "@/ui/components/filter/card";
import { FilterSection } from "@/features/common/advance-filter/filter-section";
import { validateDateFilterRange, type DateFilterErrors } from "@/domain/validation/date-filter-validations";
import { FieldError } from "@/ui/components/field/field";
import { errorToast } from "@/ui/components/toast";
import { DateInput } from "@/ui/components/date-input/date-input";
import { formatLocalDateIso } from "@/core/utils/date-fmt";
import { cn } from "@/ui/utils/cn";

type Props = {
  includeSearch?: boolean;
};

export function UnifiedPatientFilterPopover({ includeSearch = false }: Props) {
  const store = usePatientListStore();

  const [open, setOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<boolean | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<boolean | null>(null);
  const [ageTo, setAgeTo] = useState("");
  const [ageFrom, setAgeFrom] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dateError, setDateError] = useState<DateFilterErrors | null>(null);

  // Validate dates whenever they change
  useEffect(() => {
    const start = fromDate ? new Date(fromDate) : null;
    const end = toDate ? new Date(toDate) : null;
    setDateError(validateDateFilterRange(start, end));
  }, [fromDate, toDate]);

  // Sync local state when popover opens
  useEffect(() => {
    if (open) {
      setSelectedStatus(store.statusFilter);
      setSelectedRisk(store.riskFilter);

      const ageRange = store.ageRangeFilter;
      setAgeFrom(ageRange?.min?.toString() || "");
      setAgeTo(ageRange?.max?.toString() || "");

      const dateRange = store.dateRangeFilter;
      setFromDate(dateRange?.startDate ? dateRange.startDate.toISOString().split("T")[0] : "");
      setToDate(dateRange?.endDate ? dateRange.endDate.toISOString().split("T")[0] : "");
    }
  }, [open]);

  const apply = () => {
    if (dateError) {
      errorToast("Please fix validation errors before applying filters");
      return;
    }

    // Build age range
    const minAge = ageFrom ? parseInt(ageFrom) : null;
    const maxAge = ageTo ? parseInt(ageTo) : null;
    const ageRange = (minAge || maxAge) ? {
      min: minAge,
      max: maxAge,
    } : null;

    // Build date range
    const start = fromDate ? new Date(fromDate) : null;
    const end = toDate ? new Date(toDate) : null;
    const dateRange = (start || end) ? {
      startDate: start,
      endDate: end,
    } : null;

    store.updateFiltersWithoutLoad({
      statusFilter: selectedStatus,
      riskFilter: selectedRisk,
      ageRangeFilter: ageRange,
      dateRangeFilter: dateRange,
    });

    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatus(null);
    setSelectedRisk(null);
    setAgeFrom("");
    setAgeTo("");
    setFromDate("");
    setToDate("");

    store.updateFiltersWithoutLoad({
      searchQuery: "",
      statusFilter: null,
      riskFilter: null,
      ageRangeFilter: null,
      dateRangeFilter: null,
    });
    store.applyFilters();
    setOpen(false);
  };

  // Calculate total active filters count
  const getActiveFiltersCount = () => {
    let count = 0;
    if (store.statusFilter !== null) count++;
    if (store.riskFilter !== null) count++;
    if (store.ageRangeFilter) count++;
    if (store.dateRangeFilter) count++;
    return count;
  };

  return (
    <Observer>
      {() => (
        <FilterCard
          open={open}
          onOpenChange={setOpen}
          activeFiltersCount={getActiveFiltersCount()}
          onApply={apply}
          onClear={clearAll}
          clearLabel="Clear All"
          applyLabel="Apply"
          width="w-[calc(100vw-2rem)] sm:w-[400px]"
        >
          {/* Created Date Range */}
          <FilterSection
            label="Created Date Range"
            count={(fromDate || toDate) ? 1 : 0}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-secondary mb-1.5 block">
                  Start Date
                </label>
                <DateInput
                  className="w-full"
                  value={fromDate ? new Date(fromDate) : null}
                  onDateChange={(v) => setFromDate(v ? formatLocalDateIso(v) : "")}
                />
                {dateError?.start && <div className="mt-1"><FieldError>{dateError.start}</FieldError></div>}
              </div>
              <div>
                <label className="text-xs font-medium text-secondary mb-1.5 block">
                  End Date
                </label>
                <DateInput
                  className="w-full"
                  value={toDate ? new Date(toDate) : null}
                  onDateChange={(v) => setToDate(v ? formatLocalDateIso(v) : "")}
                />
                {dateError?.end && <div className="mt-1"><FieldError>{dateError.end}</FieldError></div>}
              </div>
            </div>
          </FilterSection>

          {/* Age Range */}
          <FilterSection
            label="Age Range"
            count={(ageFrom || ageTo) ? 1 : 0}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-secondary mb-1.5 block">
                  Min Age
                </label>
                <Input
                  type="number"
                  className="text-sm h-9"
                  value={ageFrom}
                  onChange={(e) => setAgeFrom(e.target.value)}
                  placeholder="Min"
                  min="0"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-secondary mb-1.5 block">
                  Max Age
                </label>
                <Input
                  type="number"
                  className="text-sm h-9"
                  value={ageTo}
                  onChange={(e) => setAgeTo(e.target.value)}
                  placeholder="Max"
                  min="0"
                />
              </div>
            </div>
          </FilterSection>

          {/* Status */}
          <FilterSection
            label="Status"
            count={selectedStatus !== null ? 1 : 0}
          >
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer  p-1 rounded transition-colors">
                <Checkbox
                  checked={selectedStatus === true}
                  onCheckedChange={() =>
                    setSelectedStatus(selectedStatus === true ? null : true)
                  }
                />
                <span className="text-sm text-secondary">Active</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer p-1 rounded transition-colors">
                <Checkbox
                  checked={selectedStatus === false}
                  onCheckedChange={() =>
                    setSelectedStatus(selectedStatus === false ? null : false)
                  }
                />
                <span className="text-sm text-secondary">Inactive</span>
              </label>
            </div>
          </FilterSection>

          {/* Risk Status */}
          <FilterSection
            label="Risk Status"
            count={selectedRisk !== null ? 1 : 0}
          >
            <div className="space-y-2">
              <label className="flex items-center space-x-2 cursor-pointer p-1 rounded transition-colors">
                <Checkbox
                  checked={selectedRisk === true}
                  onCheckedChange={() =>
                    setSelectedRisk(selectedRisk === true ? null : true)
                  }
                />
                <span className="text-sm text-secondary">Has Risks</span>
              </label>
              <label className="flex items-center space-x-2 cursor-pointer p-1 rounded transition-colors">
                <Checkbox
                  checked={selectedRisk === false}
                  onCheckedChange={() =>
                    setSelectedRisk(selectedRisk === false ? null : false)
                  }
                />
                <span className="text-sm text-secondary">No Risks</span>
              </label>
            </div>
          </FilterSection>
        </FilterCard>
      )}
    </Observer>
  );
}