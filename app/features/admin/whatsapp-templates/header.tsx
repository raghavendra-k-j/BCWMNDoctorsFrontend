import { Observer } from "mobx-react-lite";
import { MessageSquare } from "lucide-react";
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { useWhatsappTemplateStore } from "./context";
import { WhatsappUseCases, WhatsappStatuses } from "./store";

export function Header() {
  const store = useWhatsappTemplateStore();

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="WhatsApp Templates" icon={MessageSquare} />
      <div className="flex items-center gap-3">
        {/* Search */}
        <SearchInput onTextChanged={(text) => store.changeSearchQuery(text)} />

        {/* Filters */}
        <FilterByUseCasePopover />
        <FilterByStatusPopover />

        {/* Create Button */}
        <CreateButton
          onClick={() => store.navigateToCreateTemplate()}
          text="Create Template"
        />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByUseCasePopover() {
  const store = useWhatsappTemplateStore();

  return (
    <SelectList<typeof WhatsappUseCases[number]>
      dataSource={{ type: "sync", options: WhatsappUseCases }}
      selectedOptionKeys={store.useCase ? new Set([store.useCase.value]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const selected =
          keyArray.length === 0 || keyArray[0] === "null-use-case"
            ? null
            : WhatsappUseCases.find((u) => u.value === keyArray[0]) || null;
        store.changeUseCase(selected);
      }}
      multiple={false}
      keyExtractor={(u) => u.value}
      itemRenderer={(useCase, selectStore) => (
        <SelectListItem
          key={useCase.value}
          label={useCase.label}
          item={useCase}
          store={selectStore}
        />
      )}
      heading="Select Use Case"
      nullableOption={{ label: "All Use Cases", key: "null-use-case" }}
      trigger={
        <FilterButton className="max-w-52 w-52">
          <Observer>
            {() => (
              <span>{store.useCase ? store.useCase.label : "All Use Cases"}</span>
            )}
          </Observer>
        </FilterButton>
      }
    />
  );
}

function FilterByStatusPopover() {
  const store = useWhatsappTemplateStore();

  return (
    <SelectList<typeof WhatsappStatuses[number]>
      dataSource={{ type: "sync", options: WhatsappStatuses }}
      selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const selected =
          keyArray.length === 0 || keyArray[0] === "null-status"
            ? null
            : WhatsappStatuses.find((s) => s.value === keyArray[0]) || null;
        store.changeStatus(selected);
      }}
      multiple={false}
      keyExtractor={(s) => s.value}
      itemRenderer={(status, selectStore) => (
        <SelectListItem
          key={status.value}
          label={status.label}
          item={status}
          store={selectStore}
        />
      )}
      heading="Select Status"
      nullableOption={{ label: "All Status", key: "null-status" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>
            {() => (
              <span>{store.status ? store.status.label : "All Status"}</span>
            )}
          </Observer>
        </FilterButton>
      }
    />
  );
}
