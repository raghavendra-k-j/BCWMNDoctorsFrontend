<<<<<<< HEAD
import { AdminHeaderContainer, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb, AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
=======
import { AdminHeaderContainer } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageTitle } from "@/features/shared/components/admin-containers/admin-page-title";
>>>>>>> feature/forgot-and-change-password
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

<<<<<<< HEAD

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

=======
>>>>>>> feature/forgot-and-change-password
export function Header() {
    const store = useAdminUsersListStore();
    const navigate = useNavigate();
    return (
<<<<<<< HEAD
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title="Users"
                    icon={Users}
                />
            </AdminTitleGroup>
=======
        <AdminHeaderContainer>
            <AdminPageTitle title="Users" icon={Users} />
>>>>>>> feature/forgot-and-change-password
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
                    text="Create User"
                />
            </div>
<<<<<<< HEAD
        </AdminPageHeaderBar>
=======
        </AdminHeaderContainer>
>>>>>>> feature/forgot-and-change-password
    );
}

function FilterByRolePopover() {
    const store = useAdminUsersListStore();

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
                placeholder: "Search roles..."
            }}
            heading="Select Role"
            nullableOption={{
                label: "All Roles",
                key: "null-role"
            }}
            trigger={
                <FilterButton className="max-w-40 w-40">
                    <Observer>
                        {() => <span>{store.role ? store.role.name : "All Roles"}</span>}
                    </Observer>
                </FilterButton>
            }
        />
    );
}

function FilterByStatusPopover() {
    const store = useAdminUsersListStore();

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