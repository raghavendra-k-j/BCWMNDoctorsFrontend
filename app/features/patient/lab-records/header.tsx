import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { FileText } from "lucide-react";
import { Observer } from "mobx-react-lite";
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
        <SearchInput onTextChanged={(text) => {
          store.testNameFilter = text;
          store.applyFilters();
        }} placeholder="Search Test Name" />
        
        

        <FilterByConductedBy />
        <FilterBySuggestedBy />
        <FilterByPaymentStatus options={paymentOptions} />

        <CreateButton
          onClick={() => console.log("Navigate to Create Lab Record")}
          text="Add Record"
        />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByConductedBy() {
  const store = usePatientLabRecordsStore();

  // Get unique conductedBy names
  const options = Array.from(new Set(store.records.map(r => r.conductedBy))).map(name => ({ label: name, value: name }));

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={store.conductedByFilter ? new Set([store.conductedByFilter]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const k = keyArray[0];
        store.conductedByFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => <SelectListItem key={o.value} label={o.label} item={o} store={selectStore} />}
      heading="Select Conducted By"
      nullableOption={{ label: "All Technicians", key: "null-conductedBy" }}
      trigger={
        <FilterButton className="max-w-52 w-52">
          <Observer>{() => <span>{store.conductedByFilter || "All Technicians"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}

function FilterBySuggestedBy() {
  const store = usePatientLabRecordsStore();

  const options = Array.from(new Set(store.records.map(r => r.suggestedBy))).map(name => ({ label: name, value: name }));

  return (
    <SelectList<typeof options[number]>
      dataSource={{ type: "sync", options }}
      selectedOptionKeys={store.suggestedByFilter ? new Set([store.suggestedByFilter]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const k = keyArray[0];
        store.suggestedByFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => <SelectListItem key={o.value} label={o.label} item={o} store={selectStore} />}
      heading="Select Suggested By"
      nullableOption={{ label: "All Doctors", key: "null-suggestedBy" }}
      trigger={
        <FilterButton className="max-w-52 w-52">
          <Observer>{() => <span>{store.suggestedByFilter || "All Doctors"}</span>}</Observer>
        </FilterButton>
      }
    />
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
        const k = keyArray[0];
        store.paymentFilter = k ? String(k) : "";
        store.applyFilters();
      }}
      multiple={false}
      keyExtractor={(o) => o.value}
      itemRenderer={(o, selectStore) => <SelectListItem key={o.value} label={o.label} item={o} store={selectStore} />}
      heading="Select Payment Status"
      nullableOption={{ label: "All Status", key: "null-payment" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>{() => <span>{store.paymentFilter || "All Status"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}
