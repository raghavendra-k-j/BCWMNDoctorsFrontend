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
import { useTranslation } from 'react-i18next';
import { AdminUsersListContext, useAdminUsersListStore } from "./context";
import { Header } from "./header";
import { AdminUsersListStore } from "./store";


export default function AdminUsersListPage() {
    const storeRef = useRef<AdminUsersListStore | null>(null);
    const navigate = useNavigate();
    if (!storeRef.current) {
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
        <Header />
        <AdminDataTableContainer>
            <UsersTable />
        </AdminDataTableContainer>
    </AdminFixedMain>);
}


function UsersTable() {
    const store = useAdminUsersListStore();
    const { t } = useTranslation('usermgmt');

    const columns = useMemo<ColumnDef<UserListItem>[]>(() => [
        {
            id: "id",
            headerRenderFn: () => t('users_list_column_id'),
            cellRenderFn: (user) => formatUserId(user.id),
            hidden: false,
            sticky: "left",
            width: { kind: "flex", min: 60 }, // Flexible for internal display
        },
        {
            id: "name",
            headerRenderFn: () => t('users_list_column_name'),
            cellRenderFn: (user) => (
                <AdminUserTableCell
                    id={user.id}
                    name={user.fullName}
                    onClick={() => store.navigateToUserDetail(user.id)}
                    profileUrl={user.profileUrl || undefined}
                />
            ),
            width: { kind: "flex", min: 220 },
            sticky: "left",
        },
        {
            id: "username",
            headerRenderFn: () => t('users_list_column_username'),
            cellRenderFn: (user) => user.username,
            width: { kind: "flex", min: 140 },
            hidden: true,
        },
        {
            id: "email",
            headerRenderFn: () => t('users_list_column_email'),
            cellRenderFn: (user) => user.email,
            width: { kind: "flex", min: 200 },
        },
        {
            id: "phone",
            headerRenderFn: () => t('users_list_column_phone'),
            cellRenderFn: (user) => user.phone?.formatted,
            width: { kind: "flex", min: 120 }, // Flexible but enough for phone formatting
        },
        {
            id: "role",
            headerRenderFn: () => t('users_list_column_role'),
            cellRenderFn: (user) => user.role.name,
            width: { kind: "flex", min: 110 }, // Short, but keep flex for future role names
        },
        {
            id: "status",
            headerRenderFn: () => t('users_list_column_status'),
            cellRenderFn: (user) => (<UserStatusBadge status={user.status} />),
            width: { kind: "flex", min: 100 },
        },
        {
            id: "createdAt",
            headerRenderFn: () => t('users_list_column_created_date'),
            cellRenderFn: (user) => formatDate(user.createdAt),
            width: { kind: "flex", min: 120 }, // Flex for different date formats
        },
        {
            id: "actions",
            headerRenderFn: () => t('users_list_column_actions'),
            cellRenderFn: (user) => (
                <ActionCell
                    actions={[
                        {
                            label: t('users_list_action_view'),
                            icon: Edit,
                            onClick: (e) => {
                                store.navigateToUserDetail(user.id);
                            }
                        },
                        {
                            label: t('users_list_action_delete'),
                            icon: Trash2,
                            onClick: (e) => {
                                console.log("Delete action clicked for user:", user.id);
                            },
                            variant: "destructive"
                        }
                    ]}
                />
            ),
            width: { kind: "fixed", value: 80 },
            sticky: "right",
        },
    ], [t, store]);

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
                        description={t('users_list_no_users_found')}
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
