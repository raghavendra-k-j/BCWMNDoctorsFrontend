import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEmailTemplateStore } from "./context";
import { EmailUseCases, EmailStatuses } from "@/domain/email/services/service";

export function Header() {
  const store = useEmailTemplateStore();

  return (
    <AdminHeaderContainer>
      <AdminPageTitle title="Email Templates" icon={Mail} />
      <div className="flex items-center gap-3">
        <SearchInput onTextChanged={(text) => store.changeSearchQuery(text)} />
        <FilterByUseCasePopover />
        <FilterByStatusPopover />
        <CreateButton
          onClick={() => store.navigateToCreateTemplate()} // ✅ Works now
          text="Add Template"
        />
      </div>
    </AdminHeaderContainer>
  );
}

function FilterByUseCasePopover() {
  const store = useEmailTemplateStore();

  return (
    <SelectList<typeof EmailUseCases[number]>
      dataSource={{ type: "sync", options: EmailUseCases }}
      selectedOptionKeys={store.useCase ? new Set([store.useCase.value]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const selected =
          keyArray.length === 0 || keyArray[0] === "null-use-case"
            ? null
            : EmailUseCases.find((u) => u.value === keyArray[0]) || null;
        store.changeUseCase(selected);
      }}
      multiple={false}
      keyExtractor={(u) => u.value}
      itemRenderer={(useCase, selectStore) => (
        <SelectListItem key={useCase.value} label={useCase.label} item={useCase} store={selectStore} />
      )}
      heading="Select Use Case"
      nullableOption={{ label: "All Use Cases", key: "null-use-case" }}
      trigger={
        <FilterButton className="max-w-52 w-52">
          <Observer>{() => <span>{store.useCase ? store.useCase.label : "All Use Cases"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}

function FilterByStatusPopover() {
  const store = useEmailTemplateStore();

  return (
    <SelectList<typeof EmailStatuses[number]>
      dataSource={{ type: "sync", options: EmailStatuses }}
      selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
      onOptionsConfirmed={(keys) => {
        const keyArray = Array.from(keys);
        const selected =
          keyArray.length === 0 || keyArray[0] === "null-status"
            ? null
            : EmailStatuses.find((s) => s.value === keyArray[0]) || null;
        store.changeStatus(selected);
      }}
      multiple={false}
      keyExtractor={(s) => s.value}
      itemRenderer={(status, selectStore) => (
        <SelectListItem key={status.value} label={status.label} item={status} store={selectStore} />
      )}
      heading="Select Status"
      nullableOption={{ label: "All Status", key: "null-status" }}
      trigger={
        <FilterButton className="max-w-40 w-40">
          <Observer>{() => <span>{store.status ? store.status.label : "All Status"}</span>}</Observer>
        </FilterButton>
      }
    />
  );
}
