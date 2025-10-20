// AppointmentHeader.tsx
import { Observer } from "mobx-react-lite";
import { Calendar } from "lucide-react";

import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { SearchInput } from "@/ui/components/search-input";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SelectList, SelectListItem } from "@/ui/components/select-list";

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
      <div className="flex items-center gap-3">
        {/* Search by Doctor */}
        <SearchInput
          placeholder="Search Doctor"
          onTextChanged={(text) => {
            store.doctorFilter = text;
            store.applyFilters();
          }}
        />

        {/* Search by Visit Type */}
        <SearchInput
          placeholder="Search Visit Type"
          onTextChanged={(text) => {
            store.visitTypeFilter = text;
            store.applyFilters();
          }}
        />

        {/* Status Filter */}
        <FilterByStatus options={statusOptions} />

        {/* Payment Status Filter */}
        <FilterByPaymentStatus options={paymentOptions} />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByStatus({
  options,
}: {
  options: { label: string; value: string }[];
}) {
  const store = useAppointmentStore();

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={
        store.statusFilter ? new Set([store.statusFilter]) : new Set()
      }
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const k = keyArray[0];
        store.statusFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => (
        <SelectListItem
          key={o.value}
          label={o.label}
          item={o}
          store={selectStore}
        />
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

function FilterByPaymentStatus({
  options,
}: {
  options: { label: string; value: string }[];
}) {
  const store = useAppointmentStore();

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={
        store.paymentFilter ? new Set([store.paymentFilter]) : new Set()
      }
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const k = keyArray[0];
        store.paymentFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => (
        <SelectListItem
          key={o.value}
          label={o.label}
          item={o}
          store={selectStore}
        />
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
