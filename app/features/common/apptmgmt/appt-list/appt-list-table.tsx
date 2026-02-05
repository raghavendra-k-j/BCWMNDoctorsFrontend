import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from '@/core/utils/name';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { isCancellableInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { ApptDerivedStatusBadge, ApptPaymentDerivedStatusBadge } from '@/features/shared/components/badges/appt-status-badge';
import { ReportsStatusBadge } from '@/features/shared/components/badges/reports-status-badge';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/components';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { Edit, RotateCcw, UploadCloud, X } from "lucide-react";
import { Observer } from 'mobx-react-lite';
import { useMemo } from "react";

export interface ApptListTableProps {
    t: TFunction;
    isInit: () => boolean;
    isLoading: () => boolean;
    isError: () => boolean;
    isLoaded: () => boolean;
    getError: () => Error | null;
    getData: () => ApptListItem[];
    hasSearchOrFilters: () => boolean;
    currentPage: () => number;
    pageSize: () => number;
    totalItems: () => number;
    onPageChange: (pageNumber: number) => void;
    onPageSizeChange: (pageSize: number) => void;
    onRetry: () => void;

    showPatientColumn: boolean;
    showDoctorColumn: boolean;
    showViewAppt: boolean;
    showCancelAppt: boolean;
    showRescheduleAppt: boolean;
    showViewReports: boolean;

    onViewAppt: (apptId: string) => void;
    onCancelAppt: (apptId: string) => void;
    onRescheduleAppt: (apptId: string) => void;
    onUploadReports: (apptId: string) => void;
}

export function ApptListTable(props: ApptListTableProps) {
    const {
        t,
        isLoading,
        isError,
        isLoaded,
        getError,
        getData,
        hasSearchOrFilters,
        onRetry,
        showPatientColumn,
        showDoctorColumn,
        showViewAppt,
        showCancelAppt,
        showRescheduleAppt,
        showViewReports,
        onViewAppt,
        onCancelAppt,
        onRescheduleAppt,
        onUploadReports,
        currentPage,
        pageSize,
        totalItems,
        onPageChange,
        onPageSizeChange,
    } = props;

    // Check if any action is visible (based on permissions/config)
    const hasAnyAction = showViewAppt || showCancelAppt || showRescheduleAppt || showViewReports;

    const columns = useMemo((): ColumnDef<ApptListItem>[] => {
        const cols: ColumnDef<ApptListItem>[] = [];

        if (showPatientColumn) {
            cols.push({
                id: 'patientName',
                headerRenderFn: () => t("apptListTable.patientName", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-row gap-2 items-center">
                        <Avatar
                            id={appt.patientId}
                            name={appt.patientName}
                            imageUrl={serverFileUrlSafe(appt.patientProfilePictureUrl)}
                        />
                        <div className="flex flex-col gap-0.5 justify-center">
                            <span className="text-secondary font-semibold">{appt.patientName}</span>
                            <span className="text-secondary text-sm-m">{formatHashedId(appt.patientId)}</span>
                        </div>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 250 },
            });
        }

        if (showDoctorColumn) {
            cols.push({
                id: 'doctorName',
                headerRenderFn: () => t("apptListTable.doctorName", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-row gap-2 items-center">
                        <Avatar
                            id={appt.doctorId}
                            name={appt.doctorFirstName}
                            imageUrl={serverFileUrlSafe(appt.doctorProfilePictureUrl)}
                        />
                        <div className="flex flex-col gap-0.5 justify-center">
                            <span className="text-secondary font-semibold">{formatFullName(appt.doctorFirstName, appt.doctorLastName, appt.doctorSalutation)}</span>
                            <span className="text-secondary text-sm-m">{appt.doctorSpeciality}</span>
                        </div>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 250 },
            });
        }

        cols.push(
            {
                id: 'apptDateTime',
                headerRenderFn: () => t("apptListTable.appointmentDate", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-secondary font-semibold">{formatDate(appt.slotStartsAt)}</span>
                        <span className="text-secondary text-sm-m">{formatTime(appt.slotStartsAt)} - {formatTime(appt.slotEndsAt)}</span>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'derivedStatus',
                headerRenderFn: () => t("apptListTable.status", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => <div className="flex"><ApptDerivedStatusBadge
                    status={appt.derivedStatus}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'derivedPaymentStatus',
                headerRenderFn: () => t("apptListTable.paymentStatus", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => <div className="flex"><ApptPaymentDerivedStatusBadge
                    status={appt.derivedPaymentStatus}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'reports',
                headerRenderFn: () => t("apptListTable.reports", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => <div className="flex"><ReportsStatusBadge
                    hasMedicalRecordsToUpload={appt.hasMedicalRecordsToUpload}
                    isMedicalRecordsUploaded={appt.isMedicalRecordsUploaded}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'createdAt',
                headerRenderFn: () => t("apptListTable.createdAt", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-secondary font-semibold">{formatDate(appt.createdAt)}</span>
                        <span className="text-secondary text-sm-m">{formatTime(appt.createdAt)}</span>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
        );

        if (hasAnyAction) {
            cols.push({
                id: 'actions',
                headerRenderFn: () => t("apptListTable.actions", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
                        <ApptActions appt={appt} props={props} />
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
                sticky: "right",
            });
        }

        return cols;
    }, [t, showDoctorColumn, hasAnyAction, props]);

    return (
        <div className={cn(`
            h-full flex flex-col flex-1
            overflow-y-hidden
        `)}>
            <DataTable<ApptListItem>
                columns={columns}
                isInit={isLoading}
                isLoading={isLoading}
                isError={isError}
                isLoaded={isLoaded}
                getError={() => getError() || new Error("Unknown error")}
                getData={() => isLoaded() ? getData() : []}

                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: onRetry }}
                        />
                    );
                }}
                emptyRenderFn={() => {
                    const emptyMessage = hasSearchOrFilters()
                        ? t("apptsList.noResultsDescription", { ns: apptMgmtNamespace })
                        : t("apptsList.noDataDescription", { ns: apptMgmtNamespace });

                    return (
                        <DataTableEmpty
                            description={emptyMessage}
                        />
                    );
                }}
                onRowClick={showViewAppt ? (row) => onViewAppt(row.apptId) : undefined}
            />
            <Observer>
                {() => isLoaded() ? (
                    <DataTableFooter
                        currentPage={currentPage()}
                        pageSize={pageSize()}
                        totalItems={totalItems()}
                        onPageChange={onPageChange}
                        onPageSizeChange={onPageSizeChange}
                    />
                ) : null}
            </Observer>
        </div>
    );
}

function ApptActions({ appt, props }: { appt: ApptListItem, props: ApptListTableProps }) {
    const { t, showViewAppt, showCancelAppt, showRescheduleAppt, showViewReports, onViewAppt, onCancelAppt, onRescheduleAppt, onUploadReports } = props;
    const actions = [];
    if (showViewAppt) actions.push({ label: t("apptListTable.actionView", { ns: apptMgmtNamespace }), icon: Edit, onClick: () => onViewAppt(appt.apptId) });
    if (showCancelAppt && isCancellableInThisState(appt.status)) actions.push({ label: t("apptListTable.actionCancel", { ns: apptMgmtNamespace }), icon: X, onClick: () => onCancelAppt(appt.apptId) });
    if (showRescheduleAppt && isReschedulableInThisState(appt.status)) actions.push({ label: t("apptListTable.actionReschedule", { ns: apptMgmtNamespace }), icon: RotateCcw, onClick: () => onRescheduleAppt(appt.apptId) });
    if (showViewReports) actions.push({ label: t("apptListTable.actionUploadReports", { ns: apptMgmtNamespace }), icon: UploadCloud, onClick: () => onUploadReports(appt.apptId) });
    return actions.length ? <ActionCell actions={actions} /> : null;
}