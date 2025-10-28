import { AdminHeaderContainer, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { FilterButton } from "@/features/shared/components/button/filter-button";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import { useAdminUsersListStore } from "./context";
import { useNavigate } from "react-router";
import { adminCreateUserRoute } from "@/features/shared/const/admin-user-mgmt-routes";
import { useTranslation } from 'react-i18next';


/* 

function Header() {
    const store = useAdminNewUserStore();
    return (<AdminPageHeaderBar>
        <AdminTitleGroup>
            <AdminPageCrumb
                title="Users"
                variant="inactive"
                to={adminUsersListRoute}
                icon={Users}
            />
            <AdminPageCrumbSeparator />
            <AdminPageCrumb
                title="New User"
                variant="active"
                icon={UserPlus}
            />
        </AdminTitleGroup>
        <Observer>
            {() => (
                <SaveButton
                    text="Save"
                    type="submit"
                    loading={store.submitState.isLoading}
                    disabled={store.submitState.isLoading}
                />
            )}
        </Observer>
    </AdminPageHeaderBar>);
}

*/

export function Header() {
    const store = useAdminUsersListStore();
    const navigate = useNavigate();
    const { t } = useTranslation('usermgmt');
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t('users_list_page_title')}
                    icon={Users}
                />
            </AdminTitleGroup>
            <div className="flex items-center gap-3">
                <SearchInput
                    onTextChanged={(text) => {
                        store.changeSearchQuery(text);
                    }}
                />
                <FilterByRolePopover />
                <FilterByStatusPopover />
                <CreateButton
                    onClick={() => navigate(adminCreateUserRoute)}
                    text={t('users_list_btn_create')}
                />
            </div>
        </AdminPageHeaderBar>
    );
}

function FilterByRolePopover() {
    const store = useAdminUsersListStore();
    const { t } = useTranslation('usermgmt');

    return (
        <SelectList<RoleLookupItem>
            dataSource={{
                type: "async",
                loadOptions: async () => {
                    await store.lookupRoles();
                    return store.rolesQueryRes.items;
                }
            }}
            selectedOptionKeys={store.role ? new Set([store.role.id]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-role") {
                    store.changeRole(null);
                } else {
                    const role = store.rolesQueryRes.items.find(r => r.id === keyArray[0]) || null;
                    store.changeRole(role);
                }
            }}
            multiple={false}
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
                placeholder: t('users_list_filter_search_roles_placeholder')
            }}
            heading={t('users_list_filter_select_role')}
            nullableOption={{
                label: t('users_list_filter_all_roles'),
                key: "null-role"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => <span>{store.role ? store.role.name : t('users_list_filter_all_roles')}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

function FilterByStatusPopover() {
    const store = useAdminUsersListStore();
    const { t } = useTranslation('usermgmt');

    return (
        <SelectList<UserActiveStatus>
            dataSource={{
                type: "sync",
                options: UserActiveStatus.list
            }}
            selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                if (keyArray.length === 0 || keyArray[0] === "null-status") {
                    store.changeStatus(null);
                } else {
                    const status = UserActiveStatus.fromValue(keyArray[0] as string);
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
            heading={t('users_list_filter_select_status')}
            nullableOption={{
                label: t('users_list_filter_all_status'),
                key: "null-status"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => <span>{store.status ? store.status.label : t('users_list_filter_all_status')}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}