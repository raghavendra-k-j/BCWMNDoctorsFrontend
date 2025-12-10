import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Filter } from "lucide-react";
import { SearchInput } from "@/ui/components/search-input";
import { useAppointmentStore } from "./store";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

type Props = {
  includeSearch?: boolean;
};

export function UnifiedApptFilterPopover({ includeSearch = false }: Props) {
  const store = useAppointmentStore();

  const [open, setOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // sync local state when popover opens
  useEffect(() => {
    if (open) {
      setLocalSearch(store.searchQuery);
      setSelectedStatuses([...store.apptStatusFilterValues]);
      setSelectedPayments([...store.paymentStatusFilterValues]);

      const dr = store.dateRangeFilter;
      setFromDate(dr?.startDate ? dr.startDate.toISOString().split("T")[0] : "");
      setToDate(dr?.endDate ? dr.endDate.toISOString().split("T")[0] : "");
    }
  }, [open]);

  const apply = () => {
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
      apptStatusFilterValues: selectedStatuses,
      paymentStatusFilterValues: selectedPayments,
      dateRangeFilter: dateRange,
    });

    // Now trigger a SINGLE request with all filters applied
    store.applyFilters();

    setOpen(false);
  };

  const clearAll = () => {
    // Clear local state
    setLocalSearch("");
    setSelectedStatuses([]);
    setSelectedPayments([]);
    setFromDate("");
    setToDate("");

    // Update store and trigger single request
    store.updateFiltersWithoutLoad({
      searchQuery: "",
      apptStatusFilterValues: [],
      paymentStatusFilterValues: [],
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
              if (store.apptStatusFilterValues.length)
                labels.push(`${store.apptStatusFilterValues.length} status`);
              if (store.paymentStatusFilterValues.length)
                labels.push(`${store.paymentStatusFilterValues.length} payment`);
              if (store.dateRangeFilter)
                labels.push("date");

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
                placeholder="Search appointments..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
              />
            </div>
          )}

          {/* Date Range */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Date Range</h3>
            <div className="grid grid-cols-2 gap-3">
              <Input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
              <Input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>

          {/* Appointment Status */}
          <div>
            <h4 className="font-medium text-sm mb-1">Appointment Status</h4>
            <div className="space-y-2">
              {ApptStatus.list.map((s) => (
                <label key={s.value} className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedStatuses.includes(s.value)}
                    onCheckedChange={() =>
                      setSelectedStatuses((prev) =>
                        prev.includes(s.value)
                          ? prev.filter((v) => v !== s.value)
                          : [...prev, s.value]
                      )
                    }
                  />
                  <span className="text-sm">{s.label}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Payment Status */}
          <div>
            <h4 className="font-medium text-sm mb-1">Payment Status</h4>
            <div className="space-y-2">
              {ApptPaymentStatus.list.map((p) => (
                <label key={p.value} className="flex items-center gap-2">
                  <Checkbox
                    checked={selectedPayments.includes(p.value)}
                    onCheckedChange={() =>
                      setSelectedPayments((prev) =>
                        prev.includes(p.value)
                          ? prev.filter((v) => v !== p.value)
                          : [...prev, p.value]
                      )
                    }
                  />
                  <span className="text-sm">{p.label}</span>
                </label>
              ))}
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