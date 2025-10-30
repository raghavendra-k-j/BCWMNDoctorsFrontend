import { useState, useEffect } from "react";
import { Observer } from "mobx-react-lite";
import { FileText, Filter } from "lucide-react";

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { Button } from "@/ui/components/button";
import { Popover, PopoverTrigger, PopoverContent } from "@/ui/components/popover";
import { Checkbox } from "@/ui/components/checkbox";
import { usePatientLabRecordsStore } from "./context";

export function LabRecordsHeader() {
  const store = usePatientLabRecordsStore();

  const paymentOptions = [
    { label: "Completed", value: "Completed" },
    { label: "Pending", value: "Pending" },
  ];

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Lab Records" icon={FileText} />

      {/* ✅ Desktop */}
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

      {/* ✅ Mobile */}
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

  useEffect(() => {
    if (open) {
      setSelectedPayments(
        store.paymentFilter ? [store.paymentFilter] : []
      );
    }
  }, [open, store.paymentFilter]);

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
      // If multiple selected, treat as “All” (you can handle array in store if needed)
      store.paymentFilter = "";
    }
    store.applyFilters();
    setOpen(false);
  };

  const clearAll = () => {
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
            {() => (
              <span>
                {store.paymentFilter
                  ? store.paymentFilter
                  : "All Status"}
              </span>
            )}
          </Observer>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-72 p-4 space-y-4">
        {/* ✅ Search for Mobile */}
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
          <h4 className="font-medium text-sm mb-1">Payment Status</h4>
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
