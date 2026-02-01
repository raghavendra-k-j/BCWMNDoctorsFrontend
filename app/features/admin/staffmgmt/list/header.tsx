import type { StaffRoleBase } from "@/domain/common/models/staff-role-base";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { MultipleSelectList, MultipleSelectListItem } from "@/ui/components/select-list";
import { Observer } from "mobx-react-lite";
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
    const t = store.t;
    return (
        <MultipleSelectList<StaffRoleBase>
            options={store.roles}
            selectedOptionKeys={store.rolesFilter}
            onOptionsConfirmed={(keys) => {
                store.changeRoleFilters(new Set(Array.from(keys).map(k => Number(k))));
            }}
            keyExtractor={(r) => r.roleId}
            itemRenderer={(role, isSelected, toggle) => (
                <MultipleSelectListItem
                    label={role.name}
                    isSelected={isSelected}
                    onToggle={toggle}
                />
            )}
            searchKey={(r) => r.name}
            searchPlaceholder={t('listPage.filterByRole.search')}
            heading={t('listPage.filterByRole.heading')}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => {
                            const selectedRoleIds = Array.from(store.rolesFilter);
                            const selectedRoles = store.roles.filter(r => selectedRoleIds.includes(r.roleId));
                            let displayText = t('listPage.filterByRole.all');
                            if (selectedRoles.length === 1) {
                                displayText = selectedRoles[0].name;
                            } else if (selectedRoles.length > 1) {
                                displayText = t('listPage.filterByRole.selectedCount', { count: selectedRoles.length });
                            }
                            return <span>{displayText}</span>;
                        }}
                    </Observer>
                </FilterButton>
            }
        />
    );
}
