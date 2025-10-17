import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { Mail } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { EmailTemplateUseCase } from "@/domain/common/models/email-template-use-case";
import { EmailTemplateStatus } from "@/domain/common/models/email-template-status";
import { useAdminEmailTemplateNewStore } from "./context";

export function Header() {
    const store = useAdminEmailTemplateNewStore();
    return (
        <AdminHeaderContainer>
            <AdminPageTitle title="Email Templates" icon={Mail} />
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <FilterByUseCasePopover />
                <FilterByStatusPopover />
                <CreateButton
                    onClick={() => {
                        // intentionally no-op (per request)
                    }}
                    text="Create Template"
                />
            </div>
        </AdminHeaderContainer>
    );
}

function FilterByUseCasePopover() {
    const store = useAdminEmailTemplateNewStore();

    return (
        <SelectList<EmailTemplateUseCase>
            dataSource={{
                type: "sync",
                options: EmailTemplateUseCase.list
            }}
            selectedOptionKeys={store.useCase ? new Set([store.useCase.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-use-case") {
                    store.changeUseCase(null);
                } else {
                    const useCase = EmailTemplateUseCase.fromValue(keyArray[0] as string);
                    store.changeUseCase(useCase);
                }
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
            nullableOption={{
                label: "All Use Cases",
                key: "null-use-case"
            }}
            trigger={
                <FilterButton className="max-w-52 w-52">
                    <Observer>
                        {() => <span>{store.useCase ? store.useCase.label : "All Use Cases"}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

function FilterByStatusPopover() {
    const store = useAdminEmailTemplateNewStore();

    return (
        <SelectList<EmailTemplateStatus>
            dataSource={{
                type: "sync",
                options: EmailTemplateStatus.list
            }}
            selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-status") {
                    store.changeStatus(null);
                } else {
                    const status = EmailTemplateStatus.fromValue(keyArray[0] as string);
                    store.changeStatus(status);
                }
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
            nullableOption={{
                label: "All Status",
                key: "null-status"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => <span>{store.status ? store.status.label : "All Status"}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}
