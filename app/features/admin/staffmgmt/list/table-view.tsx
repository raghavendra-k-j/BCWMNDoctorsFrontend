import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminUserTableCell } from "@/features/shared/components/table-cells/user-cell";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { formatStaffUsername } from "@/features/shared/utils/staff-id-fmt";
import { Edit, Trash2, Eye, Power, PowerOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { useTranslation } from 'react-i18next';
import { StaffListRouteType } from "../../staffmgmt/route-type";
import { useStaffListStore } from "./context";

export function StaffTableView() {
    const store = useStaffListStore();
    const { t } = useTranslation(staffMgmtNamespace);
    const routeType = store.routeType;

    const columns = useMemo<ColumnDef<StaffListItem>[]>(() => {
        const baseColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "name",
                headerRenderFn: () => t('staff_list_column_name'),
                cellRenderFn: (user) => {
                    const fullName = `${user.firstName} ${user.lastName || ''}`.trim();
                    return (
                        <AdminUserTableCell
                            id={user.id}
                            name={fullName}
                            profileUrl={user.profilePictureUrl}
                            secondaryText={formatStaffUsername(user.username)}
                            onClick={() => store.navigateToStaffDetails(user.id)}
                        />
                    );
                },
                sticky: "left",
                width: { kind: "flex", min: 220 },
            },
            {
                id: "email",
                headerRenderFn: () => t('staff_list_column_email'),
                cellRenderFn: (user) => user.email,
                width: { kind: "flex", min: 240 },
            },
            {
                id: "phone",
                headerRenderFn: () => t('staff_list_column_phone'),
                cellRenderFn: (user) => user.phone,
                width: { kind: "flex", min: 160 },
            },
            {
                id: "role",
                headerRenderFn: () => t('staff_list_column_role'),
                cellRenderFn: (user) => user.roleName,
                width: { kind: "flex", min: 160 },
            },
            {
                id: "activeStatus",
                headerRenderFn: () => t('staff_list_column_status'),
                cellRenderFn: (user) => (
                    <ActiveStatusBadge isActive={user.isActive} />
                ),
                width: { kind: "flex", min: 100 },
            },
        ];

        const staffColumns: ColumnDef<StaffListItem>[] = [];

        const doctorColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "qualification",
                headerRenderFn: () => t('staff_list_column_qualification'),
                cellRenderFn: (user) => user.qualification,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "speciality",
                headerRenderFn: () => t('staff_list_column_speciality'),
                cellRenderFn: (user) => user.speciality,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "registrationNo",
                headerRenderFn: () => t('staff_list_column_registration_no'),
                cellRenderFn: (user) => user.registrationNo,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "experience",
                headerRenderFn: () => t('staff_list_column_experience'),
                cellRenderFn: (user) => user.yearsOfExperience ? `${user.yearsOfExperience} years` : null,
                width: { kind: "flex", min: 100 },
            },
        ];

        const commonColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "createdAt",
                headerRenderFn: () => t('staff_list_column_created_date'),
                cellRenderFn: (user) => formatDate(user.createdAt),
                width: { kind: "flex", min: 130 },
            },
        ];

        const actionColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "actions",
                headerRenderFn: () => t('common:actions'),
                cellRenderFn: (user) => (
                    <ActionCell
                        actions={[
                            {
                                label: t('common:view'),
                                icon: Eye,
                                onClick: () => {
                                    store.navigateToStaffDetails(user.id);
                                }
                            },
                            ...(user.isActive ? [
                                {
                                    label: t('common:deactivate'),
                                    icon: PowerOff,
                                    onClick: () => {
                                        store.openChangeStatusModal({ staffItem: user, isActivating: false });
                                    },
                                    variant: "destructive" as const
                                }
                            ] : [
                                {
                                    label: t('common:activate'),
                                    icon: Power,
                                    onClick: () => {
                                        store.openChangeStatusModal({ staffItem: user, isActivating: true });
                                    },
                                }
                            ])
                        ]}
                    />
                ),
                width: { kind: "fixed", value: 80 },
                sticky: "right",
            },
        ];

        if (routeType === StaffListRouteType.DOCTORS) {
            return [...baseColumns, ...doctorColumns, ...commonColumns, ...actionColumns];
        } else {
            return [...baseColumns, ...staffColumns, ...commonColumns, ...actionColumns];
        }
    }, [t, store, routeType]);

    return (
        <>
            <DataTable
                columns={columns}
                isInit={() => store.staffListState.isInit}
                isLoading={() => store.staffListState.isLoading}
                isError={() => store.staffListState.isError}
                isLoaded={() => store.staffListState.isLoaded}
                getError={() => store.staffListState.error as any}
                getData={() => store.staffList}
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
                        description={routeType === StaffListRouteType.DOCTORS ? t('doctors_list_no_doctors_found') : t('staff_list_no_staff_found')}
                    />
                )}
                onRowClick={(item) => {
                    store.navigateToStaffDetails(item.id);
                }}
            />
            <Observer>
                {() => store.staffListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.staffQueryRes.totalElements}
                        onPageChange={(page) => store.changePage(page)}
                        onPageSizeChange={(size) => store.changePageSize(size)}
                    />
                ) : null}
            </Observer>
        </>
    );
}