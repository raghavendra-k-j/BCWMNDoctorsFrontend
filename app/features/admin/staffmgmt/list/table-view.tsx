import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { formatFullName } from "@/core/utils/name";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { formatHashedId } from "@/domain/common/utils/format-hashed-id";
import type { StaffListItem } from "@/domain/usermgmt/models/staff-list-item";
import { AccountSetupStatusBadge } from "@/features/shared/components/badges/account-setup-status-badge";
import { ActiveStatusBadge } from "@/features/shared/components/badges/active-status-badge";
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminUserTableCell } from "@/features/shared/components/table-cells/user-cell";
import { canDeactivateStaff, canViewStaff } from "@/features/shared/permissions";
import { Badge } from "@/ui/components/badge";
import { canShowDeactivateAction } from "../utils";
import { staffMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrl } from "@/infra/api/server-file";
import { Eye, PowerOff } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { StaffListRouteType } from "../../staffmgmt/route-type";
import { type StaffSortField, useStaffListStore } from "./store";


function toAscDescValue(dir: SortDirection | null): AscDescSortValue {
    if (dir === "ASC")  return AscDescSortValue.ASC;
    if (dir === "DESC") return AscDescSortValue.DESC;
    return AscDescSortValue.NONE;
}

function fromAscDescValue(value: AscDescSortValue): SortDirection | null {
    if (value === AscDescSortValue.ASC)  return "ASC";
    if (value === AscDescSortValue.DESC) return "DESC";
    return null;
}

function makeSortTrailing(
    store: ReturnType<typeof useStaffListStore>,
    field: StaffSortField,
    currentDir: () => SortDirection | null,
) {
    return () => (
        <Observer>
            {() => {
                const dir = currentDir();
                return (
                    <AscDescSort
                        key={dir ?? "NONE"}
                        value={toAscDescValue(dir)}
                        onChange={(v) => store.changeSort(field, fromAscDescValue(v))}
                    />
                );
            }}
        </Observer>
    );
}

export function StaffTableView() {
    const store = useStaffListStore();
    const t = store.t;
    const routeType = store.routeType;

    const columns = useMemo<ColumnDef<StaffListItem>[]>(() => {
        const baseColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "name",
                headerRenderFn: () => t('listTable.name', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "name", () => store.nameSort),
                cellRenderFn: (user) => {
                    const fullName = formatFullName(user.firstName, user.lastName, user.salutation);
                    return (
                        <AdminUserTableCell
                            id={user.staffId}
                            name={fullName}
                            profileAvatarName={user.firstName}
                            profileUrl={user.profilePictureUrl ? serverFileUrl(user.profilePictureUrl) : undefined}
                            secondaryText={formatHashedId(user.staffId)}
                            onClick={() => store.navigateToStaffDetails(user.staffId)}
                        />
                    );
                },
                sticky: "left",
                width: { kind: "flex", min: 220, max: 280 },
            },
            {
                id: "email",
                headerRenderFn: () => t('listTable.email', { ns: staffMgmtNamespace }),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.email}</span>,
                width: { kind: "flex", min: 240 },
            },
            {
                id: "phone",
                headerRenderFn: () => t('listTable.phone', { ns: staffMgmtNamespace }),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.phone}</span>,
                width: { kind: "flex", min: 160 },
            },
            {
                id: "activeStatus",
                headerRenderFn: () => t('listTable.status', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "isActive", () => store.isActiveSort),
                cellRenderFn: (user) => (
                    <ActiveStatusBadge isActive={user.isActive} />
                ),
                width: { kind: "flex", min: 100 },
            },
            {
                id: "accountSetup",
                headerRenderFn: () => t('listTable.accountSetup', { ns: staffMgmtNamespace }),
                headerTrailing: routeType !== StaffListRouteType.DOCTORS
                    ? makeSortTrailing(store, "accountSetupCompleted", () => store.accountSetupSort)
                    : undefined,
                cellRenderFn: (user) => (
                    <AccountSetupStatusBadge isCompleted={user.accountSetupCompleted} />
                ),
                width: { kind: "flex", min: 140 },
            },
        ];

        const staffColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "role",
                headerRenderFn: () => t('listTable.role', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "roleName", () => store.roleSort),
                cellRenderFn: (user) => (
                    <div className="flex items-center gap-2">
                        {user.isSuperAdmin
                            ? <Badge variant="primaryTonal">{user.roleName}</Badge>
                            : <span className="text-[length:var(--data-tabe-font-size-default)]">{user.roleName}</span>
                        }
                    </div>
                ),
                width: { kind: "flex", min: 160 },
            },
        ];

        const doctorColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "qualification",
                headerRenderFn: () => t('listTable.qualification', { ns: staffMgmtNamespace }),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.qualification}</span>,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "speciality",
                headerRenderFn: () => t('listTable.speciality', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "speciality", () => store.specialitySort),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.speciality}</span>,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "registrationNo",
                headerRenderFn: () => t('listTable.registration', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "registrationNo", () => store.registrationNoSort),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.registrationNo}</span>,
                width: { kind: "flex", min: 200 },
            },
            {
                id: "experience",
                headerRenderFn: () => t('listTable.experience', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "yearsOfExperience", () => store.experienceSort),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{user.yearsOfExperience ? `${user.yearsOfExperience} years` : null}</span>,
                width: { kind: "flex", min: 100 },
            },
        ];

        const commonColumns: ColumnDef<StaffListItem>[] = [
            {
                id: "createdAt",
                headerRenderFn: () => t('listTable.created', { ns: staffMgmtNamespace }),
                headerTrailing: makeSortTrailing(store, "createdAt", () => store.createdAtSort),
                cellRenderFn: (user) => <span className="text-[length:var(--data-tabe-font-size-default)]">{formatDate(user.createdAt)}</span>,
                width: { kind: "flex", min: 130 },
            },
        ];

        const actionColumns: ColumnDef<StaffListItem>[] = (canViewStaff(store.actor.sessionRole) || canDeactivateStaff(store.actor.sessionRole)) ? [
            {
                id: "actions",
                headerRenderFn: () => "",
                cellRenderFn: (staff) => {
                    const actions = [
                        ...(canViewStaff(store.actor.sessionRole) ? [{
                            label: "View",
                            icon: Eye,
                            onClick: () => { store.navigateToStaffDetails(staff.staffId) }
                        }] : []),
                        ...(canShowDeactivateAction(staff, store.actor.sessionRole) ? [{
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
                            appError={appError}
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
                            ? 'listPage.empty.doctor.match'
                            : 'listPage.empty.staff.match';
                    } else {
                        messageKey = isDoctorPage
                            ? 'listPage.empty.doctor.default'
                            : 'listPage.empty.staff.default';
                    }

                    return (
                        <DataTableEmpty
                            description={t(messageKey, { ns: staffMgmtNamespace })}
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
