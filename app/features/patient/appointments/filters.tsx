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
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  // Sync local state when popover opens
  useEffect(() => {
    if (open) {
      setSelectedStatuses([...store.statusFilter]);
      setSelectedPayments([...store.paymentFilter]);
      
      setFromDate(
        store.fromDate 
          ? store.fromDate.toISOString().split("T")[0] 
          : ""
      );
      setToDate(
        store.toDate 
          ? store.toDate.toISOString().split("T")[0] 
          : ""
      );
    }
  }, [open, store.statusFilter, store.paymentFilter, store.fromDate, store.toDate]);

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

  const applyFilter = () => {
    // Update store with selected filters
    store.statusFilter = [...selectedStatuses];
    store.paymentFilter = [...selectedPayments];
    
    store.setFromDate(fromDate ? new Date(fromDate) : null);
    store.setToDate(toDate ? new Date(toDate) : null);
    
    // Trigger server-side filter
    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatuses([]);
    setSelectedPayments([]);
    setFromDate("");
    setToDate("");
    
    // Clear filters in store and reload
    store.clearFilters();
    setOpen(false);
  };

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

      <PopoverContent className="w-80 p-0">
        {/* Scrollable main area */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-5">

          {/* Search for mobile */}
          {includeSearch && (
            <SearchInput
              placeholder="Search Doctor or Visit Type"
              onTextChanged={(text) => store.changeSearchText(text)}
            />
          )}

          {/* Date range */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Date Range</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium">From Date</label>
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </div>

              <div>
                <label className="text-xs font-medium">To Date</label>
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>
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
                    onCheckedChange={() => toggleStatus(s.value)}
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
                    onCheckedChange={() => togglePayment(p.value)}
                  />
                  <span className="text-sm">{p.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* FIXED FOOTER */}
        <div className="p-3 border-t bg-white flex justify-between sticky bottom-0">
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