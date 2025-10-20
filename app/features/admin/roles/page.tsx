import { AppError } from "@/core/error/app-error";
import type { RoleItem } from "@/domain/usermgmt/models/role-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { AdminRolesListContext, useAdminRolesListStore } from "./context";
import { Header } from "./header";
import { AdminRolesListStore } from "./store";
import { AdminRolesUpsertDrawer } from "./upsert-drawer";

export default function AdminRolesListPage() {
    const storeRef = useRef<AdminRolesListStore | null>(null);
    if (!storeRef.current) {
        storeRef.current = new AdminRolesListStore();
        storeRef.current = new AdminRolesListStore();
    }
    return (
        <AdminRolesListContext.Provider value={storeRef.current}>
        <AdminRolesListContext.Provider value={storeRef.current}>
            <PageInner />
        </AdminRolesListContext.Provider>
        </AdminRolesListContext.Provider>
    );
}

function PageInner() {
    const store = useAdminRolesListStore();

    useEffect(() => {
        store.loadRolesList();
    }, []);

    return (
        <AdminFixedMain>
            <Header />
            <AdminDataTableContainer>
                <RolesTable />
                <AdminRolesUpsertDrawer />
            </AdminDataTableContainer>
        </AdminFixedMain>
    );
}

function RolesTable() {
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
                            onClick: () => store.onClickEditRole(role.id)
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
    ], []);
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