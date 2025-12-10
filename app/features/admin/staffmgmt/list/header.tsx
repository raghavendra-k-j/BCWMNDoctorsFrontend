import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { adminNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { Observer } from "mobx-react-lite";
import { useTranslation } from 'react-i18next';
import { useStaffListStore } from "./store";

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
        <MultipleSelectList<StaffRoleBase>
            options={store.roles}
            selectedOptionKeys={store.rolesFilter}
            onOptionsConfirmed={(keys) => {
                store.changeRoleFilters(new Set(Array.from(keys).map(k => Number(k))));
            }}
            keyExtractor={(r) => r.roleId}
            keyExtractor={(r) => r.roleId}
            itemRenderer={(role, isSelected, toggle) => (
                <MultipleSelectListItem
                    label={role.name}
                    isSelected={isSelected}
                    onToggle={toggle}
                />
            )}
            searchKey={(r) => r.name}
            searchPlaceholder={t('role_filter_search_placeholder')}
            heading={t('role_filter_header')}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => {
                            const selectedRoleIds = Array.from(store.rolesFilter);
                            const selectedRoles = store.roles.filter(r => selectedRoleIds.includes(r.roleId));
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