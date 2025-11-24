import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { Filter } from "lucide-react";
import { SearchInput } from "@/ui/components/search-input";
import { useAppointmentStore } from "./context";

type Option = {
  label: string;
  value: string;
};

type Props = {
  statusOptions: Option[];
  paymentOptions: Option[];
  includeSearch?: boolean;
};

export function FilterPopover({
  statusOptions,
  paymentOptions,
  includeSearch = false,
}: Props) {
  const store = useAppointmentStore();

  const [open, setOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  // Sync local state when popover opens
  useEffect(() => {
    if (open) {
      setSelectedStatuses([...store.statusFilter]);
      setSelectedPayments([...store.paymentFilter]);
    }
  }, [open, store.statusFilter, store.paymentFilter]);

  //----------------------------------------
  // Toggle helpers
  //----------------------------------------
  const toggleStatus = (value: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  const togglePayment = (value: string) => {
    setSelectedPayments((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  //----------------------------------------
  // Actions
  //----------------------------------------
  const applyFilter = () => {
    store.statusFilter = [...selectedStatuses];
    store.paymentFilter = [...selectedPayments];
    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatuses([]);
    setSelectedPayments([]);
    store.setFromDate(null);
    store.setToDate(null);
    store.clearFilters();
    setOpen(false);
  };

  //----------------------------------------
  // UI
  //----------------------------------------
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} />

          <Observer>
            {() => {
              const sCount = store.statusFilter.length;
              const pCount = store.paymentFilter.length;
              const hasDates = !!store.fromDate || !!store.toDate;

              const labels: string[] = [];
              if (sCount) labels.push(`${sCount} status`);
              if (pCount) labels.push(`${pCount} payment`);
              if (hasDates) labels.push("date");

              return <span>{labels.length ? labels.join(" · ") : "Filters"}</span>;
            }}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-5">

        {/* Search for mobile */}
        {includeSearch && (
          <SearchInput
            placeholder="Search Doctor or Visit Type"
            onTextChanged={(text) => {
              store.searchText = text;
              store.applyFilters();
            }}
          />
        )}

        {/* Date range */}
        <div>
          <h3 className="text-sm font-semibold mb-2">Date Range</h3>
          <div className="grid grid-cols-2 gap-3">
            <Observer>
              {() => (
                <>
                  <div>
                    <Input
                      type="date"
                      value={
                        store.fromDate
                          ? store.fromDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        store.setFromDate(
                          e.target.value ? new Date(e.target.value) : null
                        )
                      }
                    />
                  </div>

                  <div>
                    <Input
                      type="date"
                      value={
                        store.toDate
                          ? store.toDate.toISOString().split("T")[0]
                          : ""
                      }
                      onChange={(e) =>
                        store.setToDate(
                          e.target.value ? new Date(e.target.value) : null
                        )
                      }
                    />
                  </div>
                </>
              )}
            </Observer>
          </div>
        </div>

        {/* Status */}
        <div>
          <h4 className="font-medium text-sm mb-1">Status</h4>
          <div className="space-y-2">
            {statusOptions.map((s) => (
              <label key={s.value} className="flex items-center gap-2">
                <Checkbox
                  checked={selectedStatuses.includes(s.value)}
                  onCheckedChange={(checked) => {
                    if (checked === true) toggleStatus(s.value);
                    if (checked === false) toggleStatus(s.value);
                  }}
                />
                <span className="text-sm">{s.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Payment */}
        <div>
          <h4 className="font-medium text-sm mb-1">Payment Status</h4>
          <div className="space-y-2">
            {paymentOptions.map((p) => (
              <label key={p.value} className="flex items-center gap-2">
                <Checkbox
                  checked={selectedPayments.includes(p.value)}
                  onCheckedChange={(checked) => {
                    if (checked === true) togglePayment(p.value);
                    if (checked === false) togglePayment(p.value);
                  }}
                />
                <span className="text-sm">{p.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between border-t pt-3">
          <Button variant="ghost" size="sm" onClick={clearAll}>
            Clear All
          </Button>
          <Button size="sm" onClick={applyFilter}>
            Apply
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
