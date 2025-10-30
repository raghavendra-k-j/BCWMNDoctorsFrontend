import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { Calendar, Filter } from "lucide-react";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { Button } from "@/ui/components/button";
import { Input } from "@/ui/components/input";
import { useVisitStore } from "./context";

export function VisitsHeader() {
  const store = useVisitStore();

  const statusOptions = [
    { label: "Completed", value: "Completed" },
    { label: "Ongoing", value: "Ongoing" },
    { label: "Cancelled", value: "Cancelled" },
  ];

  const paymentOptions = [
    { label: "Paid", value: "Paid" },
    { label: "Pending", value: "Pending" },
  ];

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Visits" icon={Calendar} />

      {/* ✅ Desktop view */}
      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          placeholder="Search Patient, Doctor, or Department"
          onTextChanged={(text) => {
            store.searchText = text;
            store.applyFilters();
          }}
        />

        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch={false}
        />
      </div>

      {/* ✅ Mobile view */}
      <div className="flex sm:hidden items-center gap-2">
        <FilterPopover
          statusOptions={statusOptions}
          paymentOptions={paymentOptions}
          includeSearch={true}
        />
      </div>
    </AdminHeaderContainer>
  );
}

/* ----------------------------- Filter Popover ----------------------------- */
function FilterPopover({
  statusOptions,
  paymentOptions,
  includeSearch,
}: {
  statusOptions: { label: string; value: string }[];
  paymentOptions: { label: string; value: string }[];
  includeSearch?: boolean;
}) {
  const store = useVisitStore();
  const [open, setOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      setSelectedStatuses([...store.statusFilter]);
      setSelectedPayments([...store.paymentFilter]);
    }
  }, [open, store.statusFilter, store.paymentFilter]);

  const toggleStatus = (value: string) => {
    setSelectedStatuses((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const togglePayment = (value: string) => {
    setSelectedPayments((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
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
    store.setFromDate(null);
    store.setToDate(null);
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
              const hasDates = store.fromDate || store.toDate;
              const parts = [];
              if (sCount) parts.push(`${sCount} status`);
              if (pCount) parts.push(`${pCount} payment`);
              if (hasDates) parts.push("date");
              return <span>{parts.length ? parts.join(" · ") : "Filters"}</span>;
            }}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-5">
        {/* ✅ Search (mobile only) */}
        {includeSearch && (
          <SearchInput
            placeholder="Search Patient, Doctor, or Department"
            onTextChanged={(text) => {
              store.searchText = text;
              store.applyFilters();
            }}
          />
        )}

        {/* ✅ Date Range Filter */}
        <div>
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Date Range</h3>
          <div className="grid grid-cols-2 gap-3">
            <Observer>
              {() => (
                <>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                      From
                    </label>
                    <Input
                      type="date"
                      className="text-sm h-9"
                      value={store.fromDate ? store.fromDate.toISOString().split("T")[0] : ""}
                      onChange={(e) =>
                        store.setFromDate(e.target.value ? new Date(e.target.value) : null)
                      }
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                      To
                    </label>
                    <Input
                      type="date"
                      className="text-sm h-9"
                      value={store.toDate ? store.toDate.toISOString().split("T")[0] : ""}
                      onChange={(e) =>
                        store.setToDate(e.target.value ? new Date(e.target.value) : null)
                      }
                    />
                  </div>
                </>
              )}
            </Observer>
          </div>
        </div>

        {/* ✅ Status Filter */}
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

        {/* ✅ Payment Filter */}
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

        {/* ✅ Actions */}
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
