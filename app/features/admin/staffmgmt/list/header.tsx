import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { adminNamespace, commonNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { Observer } from "mobx-react-lite";
import { useTranslation } from 'react-i18next';
import { useStaffListStore } from "./context";

export function SearchBar({ placeholder }: { placeholder?: string }) {
    const store = useStaffListStore();
    return (
        <SearchInput
            className="w-full max-w-lg"
            placeholder={placeholder}
            onTextChanged={(text) => store.changeSearchQuery(text)}
        />
    );
}

export function FilterByRolePopover() {
    const store = useStaffListStore();
    const { t } = useTranslation(adminNamespace);
    return (
        <SelectList<StaffRoleBase>
            dataSource={{
                type: "sync",
                options: store.roles,
            }}
            selectedOptionKeys={store.filterSelectedRoles}
            onOptionsConfirmed={(keys) => {
                store.changeRoleFilters(new Set(Array.from(keys).map(k => Number(k))));
            }}
            multiple={true}
            keyExtractor={(r) => r.id}
            itemRenderer={(role, selectStore) => (
                <SelectListItem
                    key={role.id}
                    label={role.name}
                    item={role}
                    store={selectStore}
                />
            )}
            searchOptions={{
                searchKey: (r) => r.name,
                placeholder: t('role_filter_search_placeholder')
            }}
            heading={t('role_filter_header')}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => {
                            const selectedRoleIds = Array.from(store.filterSelectedRoles);
                            const selectedRoles = store.roles.filter(r => selectedRoleIds.includes(r.id));
                            let displayText = t('role_filter_all_roles');
                            if (selectedRoles.length === 1) {
                                displayText = selectedRoles[0].name;
                            } else if (selectedRoles.length > 1) {
                                displayText = t('role_filter_selected_count', { count: selectedRoles.length });
                            }
                            return <span>{displayText}</span>;
                        }}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

export function FilterByStatusPopover() {
    const store = useStaffListStore();
    const { t } = useTranslation([commonNamespace]);

    return (
        <SelectList<boolean>
            dataSource={{
                type: "sync",
                options: [true, false],
            }}
            selectedOptionKeys={store.filterIsActive !== null ? new Set([store.filterIsActive.toString()]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-status") {
                    store.changeActiveStatus(null);
                } else {
                    store.changeActiveStatus(keyArray[0] === "true");
                }
            }}
            multiple={false}
            keyExtractor={(s) => s.toString()}
            itemRenderer={(status, selectStore) => (
                <SelectListItem
                    key={status.toString()}
                    label={status ? t('status_filter_active') : t('status_filter_inactive')}
                    item={status}
                    store={selectStore}
                />
            )}
            heading={t('status_filter_heading')}
            nullableOption={{
                label: t('status_filter_all_status'),
                key: "null-status"
            }}
            trigger={
                <FilterButton className="max-w-36 w-36">
                    <Observer>
                        {() => <span>{store.filterIsActive !== null ? (store.filterIsActive ? t('status_filter_active') : t('status_filter_inactive')) : t('status_filter_all_status')}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}