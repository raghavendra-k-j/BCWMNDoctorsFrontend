import type { AppError } from "@/core/error/app-error";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { Button } from "@/ui/components/button";
import { Center } from "@/ui/components/center";
import { Popover, PopoverContent, PopoverTrigger } from "@/ui/components/popover";
import { ScrollArea } from "@/ui/components/scroll-area";
import { SearchInput } from "@/ui/components/search-input";
import { Spinner } from "@/ui/kit/spinner";
import { Filter, Plus, Users } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useRef } from "react";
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

    useEffect(() => {
        if (store.rolesLookupState.isInit) {
            store.lookupRoles();
        }
    }, []);

    return (
        <Popover>
            <PopoverTrigger>
                <Button variant="outline">
                    <Filter className="size-4" />
                    <Observer>
                        {() => (<span>{store.role ? store.role.name : "Filter By Role"}</span>)}
                    </Observer>
                </Button>
            </PopoverTrigger>
            <PopoverContent>
                <Observer>
                    {() => {
                        if (store.rolesLookupState.isLoaded) {
                            return (<RoleFilerMainContent />);
                        }
                        else if (store.rolesLookupState.isError) {
                            const error: AppError = store.rolesLookupState.error;
                            return (<Center>
                                <div>{error.message}</div>
                            </Center>);
                        }
                        else {
                            return (<Center className="p-6"><Spinner /></Center>);
                        }
                    }}
                </Observer>
            </PopoverContent>
        </Popover>
    );
}


function RoleFilerMainContent() {
    const store = useAdminUsersListStore();
    return (<ScrollArea className="h-[300px]">
        {store.rolesQueryRes.items.map((item) => (
            <RoleFilterItem
                key={item.id}
                item={item}
                isSelected={store.role?.id === item.id}
                onClick={() => store.changeRole(item)}
            />
        ))}
    </ScrollArea>);
}

function RoleFilterItem({ item, onClick, isSelected }: { item: RoleLookupItem, onClick: () => void, isSelected: boolean }) {
    return (<button
        onClick={onClick}
        className={`w-full text-left px-3 py-2 rounded hover:bg-primary/10 ${isSelected ? "bg-primary/20 font-semibold" : ""}`}
    >
        {item.name}
    </button>);
}