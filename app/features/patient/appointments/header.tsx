import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Calendar, Filter } from "lucide-react";

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { useAppointmentStore } from "./context";

export function AppointmentHeader() {
  const store = useAppointmentStore();

  const statusOptions = [
    { label: "Confirmed", value: "Confirmed" },
    { label: "Rescheduled", value: "Rescheduled" },
    { label: "Cancelled", value: "Cancelled" },
  ];

  const paymentOptions = [
    { label: "Completed", value: "Completed" },
    { label: "Pending", value: "Pending" },
  ];

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Appointments" icon={Calendar} />

      {/* ✅ Desktop View */}
      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          placeholder="Search Doctor or Visit Type"
          onTextChanged={(text) => {
            store.searchText = text;
            store.applyFilters();
          }}
        />

        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch={false} // ❌ No search inside on desktop
        />
      </div>

      {/* ✅ Mobile View */}
      <div className="flex sm:hidden items-center gap-2">
        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch={true} // ✅ Search is inside on mobile
        />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterPopover({
  statusOptions,
  paymentOptions,
  includeSearch,
}: {
  statusOptions: { label: string; value: string }[];
  paymentOptions: { label: string; value: string }[];
  includeSearch?: boolean;
}) {
  const store = useAppointmentStore();
  const [open, setOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  useEffect(() => {
    setSelectedStatuses([...store.statusFilter]);
    setSelectedPayments([...store.paymentFilter]);
  }, [open, store.statusFilter, store.paymentFilter]);

  const toggleStatus = (value: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(value) ? prev.filter((p) => p !== value) : [...prev, value]
    );
  };

  const togglePayment = (value: string) => {
    setSelectedPayments((prev) =>
      prev.includes(value) ? prev.filter((p) => p !== value) : [...prev, value]
    );
  };

  const applyFilter = () => {
    store.statusFilter = [...selectedStatuses];
    store.paymentFilter = [...selectedPayments];
    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedStatuses([]);
    setSelectedPayments([]);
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
              const parts = [];
              if (sCount) parts.push(`${sCount} status`);
              if (pCount) parts.push(`${pCount} payment`);
              return <span>{parts.length ? parts.join(" · ") : "Filters"}</span>;
            }}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-72 p-4 space-y-4">
        {/* ✅ Search only visible in mobile popover */}
        {includeSearch && (
          <div>
            <SearchInput
              placeholder="Search Doctor or Visit Type"
              onTextChanged={(text) => {
                store.searchText = text;
                store.applyFilters();
              }}
            />
          </div>
        )}

        {/* ✅ Status Section */}
        <div>
          <h4 className="font-medium text-sm mb-1">Status</h4>
          {statusOptions.map((opt) => (
            <label key={opt.value} className="flex items-center space-x-2">
              <Checkbox
                checked={selectedStatuses.includes(opt.value)}
                onCheckedChange={() => toggleStatus(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        {/* ✅ Payment Section */}
        <div>
          <h4 className="font-medium text-sm mb-1 mt-2">Payment Status</h4>
          {paymentOptions.map((opt) => (
            <label key={opt.value} className="flex items-center space-x-2">
              <Checkbox
                checked={selectedPayments.includes(opt.value)}
                onCheckedChange={() => togglePayment(opt.value)}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>

        {/* ✅ Footer Buttons */}
        <div className="flex justify-between pt-3 border-t mt-3">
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
