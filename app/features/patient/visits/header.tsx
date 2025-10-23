// domain/patients/visits/components/VisitsHeader.tsx
import { Observer } from "mobx-react-lite";
import { Calendar } from "lucide-react";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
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
      <div className="flex items-center gap-3">
        <SearchInput
          placeholder="Search Patient or Doctor"
          onTextChanged={(text) => {
            store.searchFilter = text;
            store.applyFilters();
          }}
        />

        <FilterByStatus options={statusOptions} />
        <FilterByPaymentStatus options={paymentOptions} />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByStatus({ options }: { options: { label: string; value: string }[] }) {
  const store = useVisitStore();

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={store.statusFilter ? new Set([store.statusFilter]) : new Set()}
      onOptionsConfirmed={(keys) => {
        let k = Array.from(keys)[0];

        // Fix: Convert nullable key to empty string so all statuses are included
        if (k === "null-status") k = "";

        store.statusFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => (
        <SelectListItem key={o.value} label={o.label} item={o} store={selectStore} />
      )}
      heading="Select Status"
      nullableOption={{ label: "All Status", key: "null-status" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>{() => <span>{store.statusFilter || "All Status"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}

function FilterByPaymentStatus({ options }: { options: { label: string; value: string }[] }) {
  const store = useVisitStore();

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={store.paymentFilter ? new Set([store.paymentFilter]) : new Set()}
      onOptionsConfirmed={(keys) => {
        let k = Array.from(keys)[0];

        // Fix: Convert nullable key to empty string so all payments are included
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
      nullableOption={{ label: "All Payments", key: "null-payment" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>{() => <span>{store.paymentFilter || "All Payments"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}
