import { AppError } from "@/core/error/app-error";
import type { RoleItem } from "@/domain/usermgmt/models/role-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from "@/ui/components/drawer";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminRolesListContext, useAdminRolesListStore } from "./context";
import { Header } from "./header";
import { AdminRolesListStore } from "./store";
import { UpsertRoleForm } from "../upsert-role/page";

export default function AdminRolesListPage() {
    const storeRef = useRef<AdminRolesListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminRolesListStore();
    }
    return (
        <AdminRolesListContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminRolesListContext.Provider>
    );
}

function PageInner() {
    const store = useAdminRolesListStore();
    const [upsertRoleId, setUpsertRoleId] = useState<number | null>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);

    useEffect(() => {
        store.loadRolesList();
    }, [store.currentPage, store.searchQuery]);

    const handleCreateRole = () => {
        setUpsertRoleId(null);
        setIsDrawerOpen(true);
    };

    const handleEditRole = (roleId: number) => {
        setUpsertRoleId(roleId);
        setIsDrawerOpen(true);
    };

    const handleSuccess = () => {
        store.loadRolesList();
        setIsDrawerOpen(false);
    };

    return (
        <AdminFixedMain>
            <Header onCreateRole={handleCreateRole} />
            <AdminDataTableContainer>
                <RolesTable onEditRole={handleEditRole} />
            </AdminDataTableContainer>

            <Drawer open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
                <DrawerContent>
                    <DrawerHeader className="flex flex-row items-center justify-between border-b border-default px-6 py-4">
                        <DrawerTitle>{upsertRoleId ? "Edit Role" : "Create Role"}</DrawerTitle>
                        <DrawerClose asChild>
                            <button
                                type="button"
                                className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
                            >
                                <span className="sr-only">Close</span>
                                ×
                            </button>
                        </DrawerClose>
                    </DrawerHeader>
                    <div className="p-6">
                        <UpsertRoleForm
                            roleId={upsertRoleId}
                            onSuccess={handleSuccess}
                        />
                    </div>
                </DrawerContent>
            </Drawer>
        </AdminFixedMain>
    );
}

function RolesTable({ onEditRole }: { onEditRole: (roleId: number) => void }) {
    const store = useAdminRolesListStore();
    const columns = useMemo<ColumnDef<RoleItem>[]>(() => [
        {
            id: "name",
            headerRenderFn: () => "Name",
            cellRenderFn: (role: RoleItem) => role.name,
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (role: RoleItem) => (
                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => onEditRole(role.id)
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => console.log("Delete action clicked for role:", role.id),
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80, min: 80 },
        },
    ], [onEditRole]);
    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.rolesListState.isInit}
                isLoading={() => store.rolesListState.isLoading}
                isError={() => store.rolesListState.isError}
                isLoaded={() => store.rolesListState.isLoaded}
                getError={() => store.rolesListState.error as any}
                getData={() => store.rolesList}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadRolesList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No roles found"
                    />
                )}
            />
            <Observer>
                {() => store.rolesListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.rolesQueryRes.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}