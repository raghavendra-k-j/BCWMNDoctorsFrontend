import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Filter, Calendar } from "lucide-react";

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { usePatientLabRecordsStore } from "./context";

/* --------------------------- Main Header --------------------------- */
export function LabRecordsHeader() {
  const store = usePatientLabRecordsStore();

  const paymentOptions = [
    { label: "Completed", value: "Completed" },
    { label: "Pending", value: "Pending" },
  ];

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Medical Records" icon={FileText} />

      {/* ✅ Desktop View */}
      <div className="hidden sm:flex items-center gap-3">
        <SearchInput
          placeholder="Search Test, Technician or Doctor"
          onTextChanged={(text) => {
            store.searchText = text;
            store.applyFilters();
          }}
        />
        <PaymentFilterPopover paymentOptions={paymentOptions} includeSearch={false} />
      </div>

      {/* ✅ Mobile View */}
      <div className="flex sm:hidden items-center gap-2">
        <PaymentFilterPopover paymentOptions={paymentOptions} includeSearch={true} />
      </div>
    </AdminHeaderContainer>
  );
}

/* --------------------------- Filter Popover --------------------------- */
function PaymentFilterPopover({
  paymentOptions,
  includeSearch,
}: {
  paymentOptions: { label: string; value: string }[];
  includeSearch?: boolean;
}) {
  const store = usePatientLabRecordsStore();
  const [open, setOpen] = useState(false);
  const [selectedPayments, setSelectedPayments] = useState<string[]>([]);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");

  useEffect(() => {
    if (open) {
      setSelectedPayments(store.paymentFilter ? [store.paymentFilter] : []);
      setFromDate(store.fromDate ? store.fromDate.toISOString().split("T")[0] : "");
      setToDate(store.toDate ? store.toDate.toISOString().split("T")[0] : "");
    }
  }, [open, store.paymentFilter, store.fromDate, store.toDate]);

  const togglePayment = (value: string) => {
    setSelectedPayments((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  const applyFilter = () => {
    if (selectedPayments.length === 0) {
      store.paymentFilter = "";
    } else if (selectedPayments.length === 1) {
      store.paymentFilter = selectedPayments[0];
    } else {
      store.paymentFilter = "";
    }

    store.fromDate = fromDate ? new Date(fromDate) : null;
    store.toDate = toDate ? new Date(toDate) : null;

    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
    setSelectedPayments([]);
    setFromDate("");
    setToDate("");
    store.clearFilters();
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <Filter size={16} />
          <Observer>
            {() => (
              <span>
                {store.paymentFilter || store.fromDate || store.toDate
                  ? "Filtered"
                  : "All Filters"}
              </span>
            )}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-4 space-y-5">
        {/* ✅ Search (for mobile only) */}
        {includeSearch && (
          <div>
            <SearchInput
              placeholder="Search Test, Technician or Doctor"
              onTextChanged={(text) => {
                store.searchText = text;
                store.applyFilters();
              }}
            />
          </div>
        )}

        {/* ✅ Payment Filter */}
        <div>
          <h4 className="font-medium text-sm mb-2">Payment Status</h4>
          <div className="space-y-2">
            {paymentOptions.map((opt) => (
              <label key={opt.value} className="flex items-center space-x-2">
                <Checkbox
                  checked={selectedPayments.includes(opt.value)}
                  onCheckedChange={() => togglePayment(opt.value)}
                />
                <span className="text-sm">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* ✅ Date Range Filter */}
        <div>
          <h4 className="font-medium text-sm mb-2 flex items-center gap-2">
            <Calendar size={14} /> Date Range
          </h4>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                Date From
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="border rounded-md px-2 py-1 text-sm w-full"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 mb-1.5 block">
                Date To
              </label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                min={fromDate}
                className="border rounded-md px-2 py-1 text-sm w-full"
              />
            </div>
          </div>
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
