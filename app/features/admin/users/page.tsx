import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import { formatUserId } from "@/domain/common/utils/format-user-id";
import type { UserListItem } from "@/domain/usermgmt/models/user-list-item";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { UserStatusBadge } from "@/features/shared/components/badges/user-status-badge";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminUserTableCell } from "@/features/shared/components/table-cells/user-cell";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { TwoColCell } from "../../shared/components/table-cells/two-col-cell";
import { AdminUsersListContext, useAdminUsersListStore } from "./context";
import { Header } from "./header";
import { AdminUsersListStore } from "./store";
import { Header } from "./header";
import { useNavigate } from "react-router";

export default function AdminUsersListPage() {
    const storeRef = useRef<AdminUsersListStore | null>(null);
    const navigate = useNavigate();
    const navigate = useNavigate();
    if (!storeRef.current) {
        storeRef.current = new AdminUsersListStore({
            navigate: navigate,
        });
        storeRef.current = new AdminUsersListStore({
            navigate: navigate,
        });
    }
    return (<AdminUsersListContext.Provider value={storeRef.current}>
        <PageInner />
    </AdminUsersListContext.Provider>);
}

function PageInner() {
    const store = useAdminUsersListStore();

    useEffect(() => {
        store.loadUsersList();
    }, [store.role, store.status, store.currentPage, store.searchQuery]);

    return (<AdminFixedMain>
    return (<AdminFixedMain>
        <Header />
        <AdminDataTableContainer>
            <UsersTable />
        </AdminDataTableContainer>
    </AdminFixedMain>);
        <AdminDataTableContainer>
            <UsersTable />
        </AdminDataTableContainer>
    </AdminFixedMain>);
}


function UsersTable() {
function UsersTable() {
    const store = useAdminUsersListStore();
    const columns = useMemo<ColumnDef<UserListItem>[]>(() => [
        {
            id: "id",
            headerRenderFn: () => "ID",
            cellRenderFn: (user) => formatUserId(user.id),
            hidden: true,
        },
        {
            id: "name",
            headerRenderFn: () => "Name",
            cellRenderFn: (user) => (<AdminUserTableCell
                id={user.id}
                name={user.fullName}
                onClick={() => store.navigateToUserDetail(user.id)}
                secondaryText={`@${user.username}`}
            />),
        },
        {
            id: "contact",
            headerRenderFn: () => "Contact",
            cellRenderFn: (user) => (
                <TwoColCell
                    primaryText={user.email}
                    secondaryText={user.phone?.formatted}
                />
            ),
        },
        {
            id: "role",
            headerRenderFn: () => "Role",
            cellRenderFn: (user) => user.role.name,
            width: { kind: "fixed", value: 150, min: 150 },
        },
        {
            id: "status",
            headerRenderFn: () => "Status",
            cellRenderFn: (user) => (<UserStatusBadge status={user.status} />),
            width: { kind: "fixed", value: 100, min: 100 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => "Created Date",
            cellRenderFn: (user) => formatDate(user.createdAt),
            width: { kind: "fixed", value: 110, min: 110 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (user) => (
                <ActionCell
                    actions={[
                        {
                            label: "View",
                            icon: Edit,
                            onClick: (e) => {
                                store.navigateToUserDetail(user.id);
                            }
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            onClick: (e) => {
                                console.log("Delete action clicked for user:", user.id);
                            },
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
                isInit={() => store.userListState.isInit}
                isLoading={() => store.userListState.isLoading}
                isError={() => store.userListState.isError}
                isLoaded={() => store.userListState.isLoaded}
                getError={() => store.userListState.error as any}
                getData={() => store.usersList}
                errorRenderFn={(error) => {
                    const appError = AppError.fromAny(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{
                                onRetry: () => store.loadUsersList()
                            }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No users found"
                    />
                )}
                onRowClick={(item) => {
                    store.navigateToUserDetail(item.id);
                }}
            />
            <Observer>
                {() => store.userListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.usersQueryRes.pageInfo.totalItems}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}