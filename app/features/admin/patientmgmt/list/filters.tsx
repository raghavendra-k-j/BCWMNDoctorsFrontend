import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Filter } from "lucide-react";
import { usePatientListStore } from "./store";

type Props = {
  includeSearch?: boolean;
};

export function UnifiedPatientFilterPopover({ includeSearch = false }: Props) {
  const store = usePatientListStore();

  const [open, setOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<boolean | null>(null);
  const [selectedRisk, setSelectedRisk] = useState<boolean | null>(null);
  const [ageTo, setAgeTo] = useState("");
  const [ageFrom, setAgeFrom] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // Sync local state when popover opens
  useEffect(() => {
    if (open) {
      setLocalSearch(store.searchQuery);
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
      startDate: start || new Date(),
      endDate: end || (start || new Date()),
    } : null;

    // Update all filters at once WITHOUT triggering individual loads
    store.updateFiltersWithoutLoad({
      searchQuery: includeSearch ? localSearch : store.searchQuery,
      statusFilter: selectedStatus,
      riskFilter: selectedRisk,
      ageRangeFilter: ageRange,
      dateRangeFilter: dateRange,
    });

    // Now trigger a SINGLE request with all filters applied
    store.applyFilters();

    setOpen(false);
  };

  const clearAll = () => {
    // Clear local state
    setLocalSearch("");
    setSelectedStatus(null);
    setSelectedRisk(null);
    setAgeFrom("");
    setAgeTo("");
    setFromDate("");
    setToDate("");

    // Update store and trigger single request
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

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} />

          <Observer>
            {() => {
              const labels: string[] = [];

              if (store.searchQuery) labels.push(`"${store.searchQuery}"`);
              if (store.statusFilter !== null) labels.push("status");
              if (store.riskFilter !== null) labels.push("risk");
              if (store.ageRangeFilter) labels.push("age");
              if (store.dateRangeFilter) labels.push("date");

              return <span>{labels.length ? labels.join(" · ") : "Filters"}</span>;
            }}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0">
        <div className="max-h-96 overflow-y-auto p-4 space-y-5">
          {includeSearch && (
            <div>
              <h3 className="text-sm font-semibold mb-2">Search</h3>
              <Input
                placeholder="Search patients ..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
          )}

          {/* Date Range - Created Date */}
          <div>
            <h3 className="text-xs font-bold text-secondary uppercase tracking-widest">Created Date Range</h3>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                placeholder="From"
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                placeholder="To"
              />
            </div>
          </div>

          {/* Age Range */}
          <div>
            <h3 className="text-xs font-bold text-secondary uppercase tracking-widest">Age Range</h3>
            <div className="grid grid-cols-2 gap-3 mt-2">
              <Input
                type="number"
                value={ageFrom}
                onChange={(e) => setAgeFrom(e.target.value)}
                placeholder="Min age"
                min="0"
              />
              <Input
                type="number"
                value={ageTo}
                onChange={(e) => setAgeTo(e.target.value)}
                placeholder="Max age"
                min="0"
              />
            </div>
          </div>

          {/* Active Status */}
          <div>
            <h4 className="text-xs font-bold text-secondary uppercase tracking-widest">Status</h4>
            <div className="space-y-2 mt-2">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={selectedStatus === true}
                  onCheckedChange={() =>
                    setSelectedStatus(selectedStatus === true ? null : true)
                  }
                />
                <span className="text-sm">Active</span>
              </label>
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={selectedStatus === false}
                  onCheckedChange={() =>
                    setSelectedStatus(selectedStatus === false ? null : false)
                  }
                />
                <span className="text-sm">Inactive</span>
              </label>
            </div>
          </div>

          {/* Risk Status */}
          <div>
            <h4 className="text-xs font-bold text-secondary uppercase tracking-widest">Risk Status</h4>
            <div className="space-y-2 mt-2">
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={selectedRisk === true}
                  onCheckedChange={() =>
                    setSelectedRisk(selectedRisk === true ? null : true)
                  }
                />
                <span className="text-sm">Has Risks</span>
              </label>
              <label className="flex items-center gap-2">
                <Checkbox
                  checked={selectedRisk === false}
                  onCheckedChange={() =>
                    setSelectedRisk(selectedRisk === false ? null : false)
                  }
                />
                <span className="text-sm">No Risks</span>
              </label>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between border-t p-3 bg-white sticky bottom-0">
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear All
          </Button>
          <Button size="sm" onClick={apply}>
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}