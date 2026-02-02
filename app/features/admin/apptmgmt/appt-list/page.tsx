import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from '@/core/utils/name';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { isCancellableInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { CancelAppointmentDialog } from "@/features/common/apptmgmt/cancel-appt/view";
import { RescheduleAppointmentModel } from "@/features/common/apptmgmt/reschedule-appt/view";
import { useSessionStore } from "@/features/session/context";
import { AdminMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminActionsGroup, AdminPageHeaderBar, AdminTitleGroup } from "@/features/shared/components/admin-containers/admin-page-header-container";
import { AdminPageCrumb } from "@/features/shared/components/admin-containers/admin-page-title";
import { AdminDataTableContainer } from '@/features/shared/components/admin-containers/data-table-container';
import { ApptDomainStatusBadge } from '@/features/shared/components/badges/appt-domain-status-badge';
import { AppointmentStatusBadge } from '@/features/shared/components/badges/appt-status-badge';
import { ReportsStatusBadge } from '@/features/shared/components/badges/reports-status-badge';
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/data-table-state-views';
import { AdminPageForbidden } from '@/features/shared/components/states/admin-page-forbidden';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { canManagePatientRecords } from "@/features/shared/permission/patientmgmt";
import { canViewPatientReport } from "@/features/shared/permissions";
import { canCancelAppt, canCreateAppt, canRescheduleAppt, canViewAppt } from "@/features/shared/permissions/appt-permissions";
import { adminNewAppointmentRoute } from "@/features/shared/routes/admin-routes";
import { apptMgmtNamespace, apptMgmtOldNamespace, commonNamespace } from "@/i18n/namespaces";
import { SearchInput } from "@/ui/components/search-input";
import { Calendar, Edit, RotateCcw, UploadCloud, X } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { ApptListFilter } from "./filter";
import { ApptListContext, ApptListStore, useApptListStore } from "./store";

export default function ApptListPage() {
    const navigate = useNavigate();
    const { t } = useTranslation([apptMgmtOldNamespace, commonNamespace, apptMgmtNamespace]);
    const sessionStore = useSessionStore();

    const store = useMemo(() => new ApptListStore({
        t,
        navigate,
        sessionStore,
    }), [t, navigate, sessionStore]);

    useEffect(() => {
        store.mount();
        return () => store.unmount();
    }, [store]);

    if (!canViewAppt(sessionStore.adminUser.sessionRole)) {
        return (
            <AdminMain scrollable={true} centered={true}>
                <AdminPageForbidden />
            </AdminMain>
        );
    }

    return (
        <ApptListContext.Provider value={store}>
            <AdminMain>
                <Header />
                <ApptsListTable />

                {/* Cancel Dialog */}
                <Observer>
                    {() => store.cancelDialogOpen && store.selectedApptId ? (
                        <CancelAppointmentDialog
                            appointmentId={store.selectedApptId}
                            onAppointmentCancelled={() => store.onAppointmentCancelled()}
                            onClose={() => store.closeCancelDialog()}
                        />
                    ) : null}
                </Observer>

                {/* Reschedule Dialog */}
                <Observer>
                    {() => store.rescheduleDialogOpen && store.selectedApptId ? (
                        <RescheduleAppointmentModel
                            apptId={store.selectedApptId}
                            onApptRescheduled={() => store.onAppointmentRescheduled()}
                            onClose={() => store.closeRescheduleDialog()}
                        />
                    ) : null}
                </Observer>
            </AdminMain>
        </ApptListContext.Provider>
    );
}

function Header() {
    const store = useApptListStore();
    const { t } = store;
    const isDoctor = store.actor.sessionRole.type.isDoctor;
    const titleKey = isDoctor ? "apptsList.myApptsPageTitle" : "apptsList.allApptsPageTitle";
    return (
        <AdminPageHeaderBar>
            <AdminTitleGroup>
                <AdminPageCrumb
                    title={t(titleKey, { ns: apptMgmtNamespace })}
                    icon={Calendar}
                />
            </AdminTitleGroup>
            <AdminActionsGroup className="flex-1 justify-end gap-2 min-w-0 items-center">
                <SearchInput
                    className="flex-1 min-w-0 max-w-md"
                    placeholder={t("apptsList.searchPlaceholder", { ns: apptMgmtNamespace })}
                    onTextChanged={(text) => store.changeSearchQuery(text)}
                />
                <ApptListFilter />
                {canCreateAppt(store.actor.sessionRole) && (
                    <CreateButton
                        onClick={() => store.navigate(adminNewAppointmentRoute)}
                        text={t("actions.newAppt", { ns: apptMgmtNamespace })}
                    />
                )}
            </AdminActionsGroup>
        </AdminPageHeaderBar>
    );
}



// Inlined ApptsListTable component from view.tsx
function ApptsListTable() {
    const store = useApptListStore();
    const t = store.t;
    const roleType = store.actor.sessionRole.type;
    const isDoctor = roleType.isDoctor;
    const sessionRole = store.actor.sessionRole;
    
    const columns = useMemo<ColumnDef<ApptListItem>[]>(() => {
        const baseColumns: ColumnDef<ApptListItem>[] = [
            {
                id: 'apptId',
                headerRenderFn: () => t("apptListTable.id", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => formatHashedId(appt.apptId),
                width: { kind: 'flex', weight: 1, min: 160 },
            },
            {
                id: 'patient',
                headerRenderFn: () => t("apptListTable.patientName", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => appt.patientName,
                width: { kind: 'flex', weight: 1, min: 200 },
            },
        ];

        const doctorColumn: ColumnDef<ApptListItem> = {
            id: 'doctor',
            headerRenderFn: () => t("apptListTable.doctorName", { ns: apptMgmtNamespace }),
            cellRenderFn: (appt) => formatFullName(appt.doctorFirstName, appt.doctorLastName),
            width: { kind: 'flex', weight: 1, min: 200 },
        };

        const midColumns: ColumnDef<ApptListItem>[] = [
            {
                id: 'apptDate',
                headerRenderFn: () => t("apptListTable.appointmentDate", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => formatDate(appt.slotStartsAt),
                width: { kind: 'flex', weight: 1, min: 160 },
            },
            {
                id: 'startTime',
                headerRenderFn: () => t("apptListTable.startTime", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => formatTime(appt.slotStartsAt),
                width: { kind: 'flex', weight: 1, min: 120 },
            },
            {
                id: 'endTime',
                headerRenderFn: () => t("apptListTable.endTime", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => formatTime(appt.slotEndsAt),
                width: { kind: 'flex', weight: 1, min: 120 },
            },

            {
                id: 'reports',
                headerRenderFn: () => t("apptListTable.reports", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <ReportsStatusBadge
                        reportsUploaded={appt.reportsUploaded}
                        hasRecordsToUpload={appt.hasRecordsToUpload}
                    />
                ),
                width: { kind: 'flex', weight: 1, min: 160 },
            },
            {
                id: 'status',
                headerRenderFn: () => t("apptListTable.status", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (<AppointmentStatusBadge status={appt.status} />),
                width: { kind: 'flex', weight: 1, min: 120 },
            },
            {
                id: 'paymentStatus',
                headerRenderFn: () => t("apptListTable.paymentStatus", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <ApptDomainStatusBadge
                        status={appt.paymentStatus?.value || null}
                        isFreeAppointment={appt.isFreeAppointment}
                    />
                ),
                width: { kind: 'flex', weight: 1, min: 140 },
            },
            {
                id: 'createdAt',
                headerRenderFn: () => t("apptListTable.createdAt", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => formatDate(appt.createdAt),
                width: { kind: 'flex', weight: 1, min: 160 },
            },
        ];

        // Permissions
        const hasAnyAction = canViewAppt(sessionRole) || canCancelAppt(sessionRole) || canRescheduleAppt(sessionRole) || canViewPatientReport(sessionRole);

        const actionColumn: ColumnDef<ApptListItem> = {
            id: 'actions',
            headerRenderFn: () => t("apptListTable.actions", { ns: apptMgmtNamespace }),
            sticky: "right",
            width: { kind: 'flex', weight: 1, min: 120 },
            cellRenderFn: (appt) => {
                const showView = canViewAppt(sessionRole);
                const showCancel = canCancelAppt(sessionRole) && isCancellableInThisState(appt.status);
                const showReschedule = canRescheduleAppt(sessionRole) && isReschedulableInThisState(appt.status);
                const showUploadReports = canViewPatientReport(sessionRole);
                const actions = [];
                if (showView) {
                    actions.push({
                        label: t("apptListTable.actionView", { ns: apptMgmtNamespace }),
                        icon: Edit,
                        onClick: () => { store.navigateToAppointmentDetails(appt.apptId) }
                    });
                }

                if (showCancel) {
                    actions.push({
                        label: t("apptListTable.actionCancel", { ns: apptMgmtNamespace }),
                        icon: X,
                        onClick: () => store.openCancelDialog(appt.apptId)
                    });
                }

                if (showReschedule) {
                    actions.push({
                        label: t("apptListTable.actionReschedule", { ns: apptMgmtNamespace }),
                        icon: RotateCcw,
                        onClick: () => store.openRescheduleDialog(appt.apptId)
                    });
                }

                if (showUploadReports) {
                    actions.push({
                        label: t("apptListTable.actionUploadReports", { ns: apptMgmtNamespace }),
                        icon: UploadCloud,
                        onClick: () => { store.navigateToUploadReport(appt.apptId) }
                    });
                }

                if (actions.length === 0) return null;

                return <ActionCell actions={actions} />;
            },
        };

        const result = isDoctor
            ? [...baseColumns, ...midColumns]
            : [...baseColumns, doctorColumn, ...midColumns];

        if (hasAnyAction) {
            result.push(actionColumn);
        }

        return result;

    }, [isDoctor, t, store]);

    return (
        <AdminDataTableContainer>
            <DataTable
                columns={columns}
                isInit={() => store.apptsListState.isInit}
                isLoading={() => store.apptsListState.isLoading}
                isError={() => store.apptsListState.isError}
                isLoaded={() => store.apptsListState.isLoaded}
                getError={() => store.apptsListState.error}
                getData={() => store.apptsListState.value.content}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadAppts() }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    let description: string;
                    if (store.hasSearchOrFilters) {
                        description = t("apptsList.noResultsDescription", { ns: apptMgmtNamespace });
                    }
                    else {
                        description = t("apptsList.noDataDescription", { ns: apptMgmtNamespace });
                    }
                    return (
                        <DataTableEmpty
                            description={description}
                        />
                    );
                }}
                onRowClick={(item) => store.navigateToAppointmentDetails(item.apptId)}
            />
            {/* Footer */}
            <Observer>
                {() => store.apptsListState.isLoaded ? (
                    <DataTableFooter
                        currentPage={store.currentPage}
                        pageSize={store.pageSize}
                        totalItems={store.apptListStateValue.totalElements}
                        onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                        onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                    />
                ) : null}
            </Observer>
        </AdminDataTableContainer>
    );
}