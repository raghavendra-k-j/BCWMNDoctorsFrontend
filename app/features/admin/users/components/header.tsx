import { Users, Filter } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useState } from "react";
import { UserActiveStatus } from "@/domain/common/models/user-active-status";
import type { RoleLookupItem } from "@/domain/common/models/role-lookup-item";
import { SearchInput } from "@/ui/components/search-input";
import { SelectList, SelectListItem } from "@/ui/components/select-list";
import { CreateButton } from "@/ui/kit/button/create-button";
import { FilterButton } from "@/ui/kit/button/filter-button";
import { Button } from "@/ui/components/button";
import {
    Drawer,
    DrawerClose,
    DrawerContent,
    DrawerFooter,
    DrawerHeader,
    DrawerTitle,
    DrawerTrigger,
} from "@/ui/components/drawer";
import { Label } from "@/ui/components/label";
import { Field, FieldLabel, FieldContent } from "@/ui/components/field";
import { AdminUsersListContext, useAdminUsersListStore } from "../context";

export function Header() {
    const store = useAdminUsersListStore();
    const [drawerOpen, setDrawerOpen] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            if (window.innerWidth >= 1024 && drawerOpen) {
                setDrawerOpen(false);
            }
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, [drawerOpen]);

    return (
        <div className="bg-surface border-b border-default px-6 py-3 flex-shrink-0">
            <div className="flex justify-between items-center gap-3">
                <h1 className="text-lg font-bold flex items-center gap-1">
                    <Users className="size-5 mr-2" />
                    <span>Users</span>
                </h1>

                <div className="hidden lg:flex items-center gap-3 flex-1 justify-end">
                    <SearchInput
                        className="w-auto max-w-60"
                        onTextChanged={(text) => {
                            store.changeSearchQuery(text);
                        }}
                    />
                    <FilterByRolePopover />
                    <FilterByStatusPopover />
                    <CreateButton text="Create User" />
                </div>

                <div className="flex lg:hidden items-center gap-3">
                    <CreateButton text="Create User" />
                    <Drawer direction="right" open={drawerOpen} onOpenChange={setDrawerOpen}>
                        <DrawerTrigger asChild>
                            <Button variant="outline" size="sm">
                                <Filter className="size-4" />
                            </Button>
                        </DrawerTrigger>
                        <DrawerContent className="z-[100]">
                            <DrawerHeader>
                                <DrawerTitle>Filters & Search</DrawerTitle>
                            </DrawerHeader>
                            <div className="flex flex-col gap-4 p-4 overflow-y-auto flex-1">
                                <Field className="gap-1">
                                    <FieldLabel>Search</FieldLabel>
                                    <FieldContent>
                                        <SearchInput
                                            className="w-full"
                                            onTextChanged={(text) => {
                                                store.changeSearchQuery(text);
                                            }}
                                        />
                                    </FieldContent>
                                </Field>
                                <Field className="gap-1">
                                    <FieldLabel>Filter by Role</FieldLabel>
                                    <FieldContent>
                                        <FilterByRolePopover />
                                    </FieldContent>
                                </Field>
                                <Field className="gap-1">
                                    <FieldLabel>Filter by Status</FieldLabel>
                                    <FieldContent>
                                        <FilterByStatusPopover />
                                    </FieldContent>
                                </Field>
                            </div>
                            <DrawerFooter>
                                <DrawerClose asChild>
                                    <Button variant="outline">Close</Button>
                                </DrawerClose>
                            </DrawerFooter>
                        </DrawerContent>
                    </Drawer>
                </div>
            </div>
        </div>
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
                },
            }}
            selectedOptionKeys={store.role ? new Set([store.role.id]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                const role =
                    keyArray.length > 0
                        ? store.rolesQueryRes.items.find((r) => r.id === keyArray[0]) ||
                        null
                        : null;
                store.changeRole(role);
            }}
            multiple={false}
            keyExtractor={(r) => r.id}
            itemRenderer={(role, selectStore) => (
                <SelectListItem key={role.id} label={role.name} item={role} store={selectStore} />
            )}
            searchOptions={{
                searchKey: (r) => r.name,
                placeholder: "Search roles...",
            }}
            heading="Select Role"
            trigger={
                <FilterButton className="w-full lg:w-40">
                    <Observer>
                        {() => <span>{store.role ? store.role.name : "Filter By Role"}</span>}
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
                options: UserActiveStatus.list,
            }}
            selectedOptionKeys={store.status ? new Set([store.status.value]) : new Set()}
            onOptionsConfirmed={(keys) => {
                const keyArray = Array.from(keys);
                const status =
                    keyArray.length > 0
                        ? UserActiveStatus.fromValue(keyArray[0] as string)
                        : null;
                store.changeStatus(status);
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
            trigger={
                <FilterButton className="w-full lg:w-40">
                    <Observer>
                        {() => (
                            <span>{store.status ? store.status.label : "Filter By Status"}</span>
                        )}
                    </Observer>
                </FilterButton>
            }
        />
    );
}