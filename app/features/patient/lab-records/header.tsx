import { Observer } from "mobx-react-lite";
import { FileText } from "lucide-react";

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SelectList, SelectListItem } from "@/ui/components/select-list";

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
      <div className="flex items-center gap-3">
        {/* Single Text Filter */}
        <SearchInput
          placeholder="Search Test, Technician or Doctor"
          onTextChanged={(text) => {
            store.searchText = text;
            store.applyFilters();
          }}
        />

        {/* Payment Dropdown */}
        <FilterByPaymentStatus options={paymentOptions} />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByPaymentStatus({ options }: { options: { label: string; value: string }[] }) {
  const store = usePatientLabRecordsStore();

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={store.paymentFilter ? new Set([store.paymentFilter]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        let k = keyArray[0];

        // Fix: Convert "null-payment" to empty string so all statuses are included
        if (k === "null-payment") k = "";

        store.paymentFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => (
        <SelectListItem key={o.value} label={o.label} item={o} store={selectStore} />
      )}
      heading="Select Payment Status"
      nullableOption={{ label: "All Status", key: "null-payment" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>{() => <span>{store.paymentFilter ? store.paymentFilter : "All Status"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}
