import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { Button } from "@/ui/components/button";
import { SelectListItem } from "@/ui/components/select-list";
import { SearchInput } from "@/ui/components/search-input";
import { AsyncSelectList } from "@/ui/kit/select-list";
import { Filter, Plus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useRef } from "react";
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

    return (
        <AsyncSelectList<RoleLookupItem>
            loadOptions={async () => {
                await store.lookupRoles();
                return store.rolesQueryRes.items;
            }}
            selectedItem={store.role}
            onItemSelected={store.changeRole}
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