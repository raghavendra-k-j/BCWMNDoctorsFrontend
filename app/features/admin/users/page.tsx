import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { Button } from "@/ui/components/button";
import { SelectList, SelectListItem, SelectListErrorView } from "@/ui/components/select-list";
import { SearchInput } from "@/ui/components/search-input";
import { Filter, Plus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef, useState } from "react";
import { AdminUsersListContext, useAdminUsersListStore } from "./context";
import { AdminUsersListStore } from "./store";

export default function AdminUsersListPage() {
    const storeRef = useRef<AdminUsersListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminUsersListStore();
    }
    return (<AdminUsersListContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminUsersListContext.Provider>);
}

function PageInner() {
    const store = useAdminUsersListStore();
    return (<div className="flex-1">
        <Header />
    </div>);
}


function Header() {
    const store = useAdminUsersListStore();
    return (<div className="bg-surface border-b border-default flex justify-between items-center px-6 py-2">
        <h1 className="text-lg font-bold flex items-center gap-1">
            <Users className="size-5 mr-2" />
            <span>Users</span>
        </h1>
        <div className="flex items-center gap-3">
            <SearchInput
                onTextChanged={(text) => {
                    console.log("Search text:", text);
                }}
            />
            <FilterByRolePopover />
            <Button>
                <Plus className="size-4" />
                Create User
            </Button>
        </div>
    </div>);
}



function FilterByRolePopover() {
    const store = useAdminUsersListStore();
    const [selectedRole, setSelectedRole] = useState(new Set<number>(store.role ? [store.role.id] : []));

    return (
        <SelectList<RoleLookupItem>
            dataSource={{
                type: "async",
                loadOptions: async () => {
                    await store.lookupRoles();
                    return store.rolesQueryRes.items;
                },
                errorRenderer: (error, retry) => (
                    <SelectListErrorView
                        message="Unable to load roles"
                        retryOptions={{
                            callback: retry
                        }}
                    />
                )
            }}
            selectedOptionKeys={selectedRole}
            onOptionsConfirmed={(keys) => {
                const roleId = Array.from(keys)[0] as number;
                const role = store.rolesQueryRes.items.find(r => r.id === roleId);
                if (role) {
                    store.changeRole(role);
                    setSelectedRole(new Set([roleId]));
                } else {
                    store.changeRole(null);
                    setSelectedRole(new Set());
                }
            }}
            multiple={false}
            keyExtractor={r => r.id}
            itemRenderer={(role, selectStore) => (
                <SelectListItem
                    key={role.id}
                    label={role.name}
                    item={role}
                    store={selectStore}
                />
            )}
            searchOptions={{
                searchKey: r => r.name,
                placeholder: "Search roles..."
            }}
            trigger={
                <Button variant="outline">
                    <Filter className="size-4" />
                    <Observer>
                        {() => (<span>{store.role ? store.role.name : "Filter By Role"}</span>)}
                    </Observer>
                </Button>
            }
        />
    );
}