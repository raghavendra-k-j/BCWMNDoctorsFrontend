import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminUserTableCell } from "@/features/shared/components/table-cells/user-cell";
import { canDeactivateStaff, canViewStaff } from "@/features/shared/permission/staffmgmt";
import { formatStaffUsername } from "@/features/shared/utils/staff-id-fmt";
import { serverFileUrl } from "@/infra/api/server-file";
import { Eye, PowerOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { StaffListRouteType } from "../../staffmgmt/route-type";
import { useStaffListStore } from "./store";
import { staffMgmtNewNamespace } from "@/i18n/namespaces";

export function StaffTableView() {
    const store = useStaffListStore();
    const t = store.t;
    const routeType = store.routeType;

    const columns = useMemo<ColumnDef<StaffListItem>[]>(() => {
        const baseColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "name",
                headerRenderFn: () => t('list.columns.name', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => {
                    const fullName = `${user.firstName} ${user.lastName || ''}`.trim();
                    return (
                        <AdminUserTableCell
                            id={user.staffId}
                            name={fullName}
                            profileUrl={user.profilePictureUrl ? serverFileUrl(user.profilePictureUrl) : undefined}
                            secondaryText={formatStaffUsername(user.username)}
                            onClick={() => store.navigateToStaffDetails(user.staffId)}
                        />
                    );
                },
                sticky: "left",
                width: { kind: "flex", min: 220 },
            },
            {
                id: "email",
                headerRenderFn: () => t('list.columns.email', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.email,
                width: { kind: "flex", min: 240 },
            },
            {
                id: "phone",
                headerRenderFn: () => t('list.columns.phone', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.phone,
                width: { kind: "flex", min: 160 },
            },
            {
                id: "role",
                headerRenderFn: () => t('list.columns.role', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.roleName,
                width: { kind: "flex", min: 160 },
            },
            {
                id: "activeStatus",
                headerRenderFn: () => t('list.columns.status', { ns: staffMgmtNewNamespace }),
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
                headerRenderFn: () => t('list.columns.qualification', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.qualification,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "speciality",
                headerRenderFn: () => t('list.columns.speciality', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.speciality,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "registrationNo",
                headerRenderFn: () => t('list.columns.registration', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.registrationNo,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "experience",
                headerRenderFn: () => t('list.columns.experience', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => user.yearsOfExperience ? `${user.yearsOfExperience} years` : null,
                width: { kind: "flex", min: 100 },
            },
        ];

        const commonColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "createdAt",
                headerRenderFn: () => t('list.columns.created', { ns: staffMgmtNewNamespace }),
                cellRenderFn: (user) => formatDate(user.createdAt),
                width: { kind: "flex", min: 130 },
            },
        ];

        const actionColumns: ColumnDef<StaffListItem>[] = (canViewStaff(store.actor) || canDeactivateStaff(store.actor)) ? [
            {
                id: "actions",
                headerRenderFn: () => "",
                cellRenderFn: (staff) => {
                    const actions = [
                        ...(canViewStaff(store.actor) ? [{
                            label: "View",
                            icon: Eye,
                            onClick: () => { store.navigateToStaffDetails(staff.staffId) }
                        }] : []),
                        ...(staff.isActive && canDeactivateStaff(store.actor) ? [{
                            label: "Deactivate",
                            icon: PowerOff,
                            onClick: () => { store.setDeactivateModalStaffMember(staff); },
                            variant: "destructive" as const
                        }] : [])
                    ];
                    return (
                        <ActionCell
                            actions={actions}
                        />
                    );
                },
                width: { kind: "fixed", value: 80 },
                sticky: "right",
            },
        ] : [];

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
                getError={() => store.staffListState.error}
                getData={() => store.staffList}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadUsersList() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    const isDoctorPage = routeType === StaffListRouteType.DOCTORS;
                    const hasFilters = store.hasSearchOrFilters();

                    // Determine the correct key based on Page Type and Filter State
                    let messageKey: string;

                    if (hasFilters) {
                        messageKey = isDoctorPage
                            ? 'list.empty.doctor.match'
                            : 'list.empty.staff.match';
                    } else {
                        messageKey = isDoctorPage
                            ? 'list.empty.doctor.default'
                            : 'list.empty.staff.default';
                    }

                    return (
                        <DataTableEmpty
                            description={t(messageKey, { ns: staffMgmtNewNamespace })}
                        />
                    );
                }}
                onRowClick={(item) => {
                    store.navigateToStaffDetails(item.staffId);
                }}
            />
            <Observer>
                {() => store.staffListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.staffQueryRes.totalElements}
                        onPageChange={(pageNumber) => store.changePage(pageNumber)}
                        onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                    />
                ) : null}
            </Observer>
        </>
    );
}
