import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from "@/core/utils/name";
import { ApptDerivedStatus } from '@/domain/appt/models/appt-derived-statuses';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { isCancellableInThisState, isReportsAccessibleInThisState, isReportsUploadableInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { ApptPaymentDerivedStatusBadge, LiveAnimatedStatusBadge } from '@/features/shared/components/badges/appt-status-badge';
import { ReportsStatusBadge } from '@/features/shared/components/badges/reports-status-badge';
import { AscDescSort, AscDescSortValue, DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/components';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { DoctorCell } from '@/features/shared/components/table-cells/doctor-cell';
import { apptBaseNamespace, apptMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { OverflowText } from "@/ui/components/overflow-text/overflow-text";
import { cn } from "@/ui/utils/cn";
import type { TFunction } from "i18next";
import { ArrowDownAZ, ArrowDownZA, Edit, RotateCcw, UploadCloud, X } from "lucide-react";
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
    canManageExpiredAppt: boolean;
    isApptLive: (apptId: string) => boolean;

    onViewAppt: (apptId: string) => void;
    onCancelAppt: (apptId: string) => void;
    onRescheduleAppt: (apptId: string) => void;
    onUploadReports: (apptId: string) => void;

    // Sorting props
    patientNameSort: SortDirection | null;
    doctorNameSort: SortDirection | null;
    apptDateSort?: SortDirection | null;
    createdDateSort?: SortDirection | null;
    onSortChange: (field: 'patientName' | 'doctorName' | 'apptStartsAt' | 'createdAt', direction: SortDirection | null) => void;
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
        patientNameSort,
        doctorNameSort,
        apptDateSort,
        createdDateSort,
        onSortChange,
        isApptLive,
    } = props;

    // Check if any action is visible (based on permissions/config)
    const hasAnyAction = showViewAppt || showCancelAppt || showRescheduleAppt || showViewReports;

    const columns = useMemo((): ColumnDef<ApptListItem>[] => {
        const cols: ColumnDef<ApptListItem>[] = [];


        if (showDoctorColumn) {
            cols.push({
                id: 'doctorName',
                headerRenderFn: () => t("apptListTable.doctorName", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <AscDescSort
                        value={doctorNameSort === 'ASC' ? AscDescSortValue.ASC : doctorNameSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                        onChange={(v) => onSortChange('doctorName', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                        icons={{
                            none: undefined,
                            asc: ArrowDownAZ,
                            desc: ArrowDownZA,
                        }}
                    />
                ),
                cellRenderFn: (appt) => (
                    <DoctorCell
                        doctorId={appt.doctorId}
                        firstName={appt.doctorFirstName}
                        lastName={appt.doctorLastName}
                        salutation={appt.doctorSalutation}
                        profilePictureUrl={appt.doctorProfilePictureUrl}
                        speciality={appt.doctorSpeciality}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 250 },
            });
        }

        cols.push(
            {
                id: 'apptDateTime',
                headerRenderFn: () => t("apptListTable.appointmentDate", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <AscDescSort
                        value={apptDateSort === 'ASC' ? AscDescSortValue.ASC : apptDateSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                        onChange={(v) => onSortChange('apptStartsAt', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                        icons={{
                            none: undefined,
                            asc: ArrowDownAZ,
                            desc: ArrowDownZA,
                        }}
                    />
                ),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-[length:var(--data-tabe-font-size-default)] font-medium">{formatDate(appt.slotStartsAt)}</span>
                        <span className="text-secondary text-[length:var(--data-tabe-font-size-secondary)]">{formatTime(appt.slotStartsAt)} - {formatTime(appt.slotEndsAt)}</span>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
        );

        if (showPatientColumn) {
            cols.push({
                id: 'patientName',
                headerRenderFn: () => t("apptListTable.patientName", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <AscDescSort
                        value={patientNameSort === 'ASC' ? AscDescSortValue.ASC : patientNameSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                        onChange={(v) => onSortChange('patientName', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                        icons={{
                            none: undefined,
                            asc: ArrowDownAZ,
                            desc: ArrowDownZA,
                        }}
                    />
                ),
                cellRenderFn: (appt) => (
                    <div className="flex flex-row gap-2 items-center min-w-0">
                        <Avatar
                            id={appt.patientId}
                            name={appt.patientName}
                            className="shrink-0"
                            imageUrl={serverFileUrlSafe(appt.patientProfilePictureUrl)}
                        />
                        <div className="flex flex-col gap-0.5 justify-center min-w-0">
                            <OverflowText text={formatFullName(appt.patientName, null, appt.patientSalutation)} className="text-[length:var(--data-tabe-font-size-default)] font-medium" />
                            <span className="text-secondary text-[length:var(--data-tabe-font-size-secondary)]">{formatHashedId(appt.patientId)}</span>
                        </div>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 250 },
            });
        }

        cols.push(
            {
                id: 'derivedStatus',
                headerRenderFn: () => t("apptListTable.status", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <Observer>{() => (
                            <LiveAnimatedStatusBadge
                                status={appt.derivedStatus}
                                isLive={isApptLive(appt.apptId)}
                            />
                        )}</Observer>
                        <span className="text-secondary text-[length:var(--data-tabe-font-size-secondary)]">{formatHashedId(appt.apptId)}</span>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'derivedPaymentStatus',
                headerRenderFn: () => t("apptListTable.paymentStatus", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => <div className="flex">
                    <ApptPaymentDerivedStatusBadge
                        status={appt.derivedPaymentStatus}
                    />
                </div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'visitCategory',
                headerRenderFn: () => t("apptListTable.visitCategory", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        {appt.clinicalCategoryName ? (
                            <span className="text-[length:var(--data-tabe-font-size-default)] font-medium">
                                {appt.clinicalCategoryName}
                            </span>
                        ) : null}
                        {appt.apptTypeName ? (
                            <span className="text-secondary text-[length:var(--data-tabe-font-size-secondary)]">
                                {appt.apptTypeName}
                            </span>
                        ) : null}
                        {!appt.clinicalCategoryName && !appt.apptTypeName && (
                            <span className="text-[length:var(--data-tabe-font-size-default)]">-</span>
                        )}
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'reports',
                headerRenderFn: () => t("apptListTable.reports", { ns: apptMgmtNamespace }),
                cellRenderFn: (appt) => <div className="flex"><ReportsStatusBadge
                    medicalRecordsStatus={appt.medicalRecordsStatus}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'createdAt',
                headerRenderFn: () => t("apptListTable.createdAt", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <AscDescSort
                        value={createdDateSort === 'ASC' ? AscDescSortValue.ASC : createdDateSort === 'DESC' ? AscDescSortValue.DESC : AscDescSortValue.NONE}
                        onChange={(v) => onSortChange('createdAt', v === AscDescSortValue.NONE ? null : v === AscDescSortValue.ASC ? 'ASC' : 'DESC')}
                        icons={{
                            none: undefined,
                            asc: ArrowDownAZ,
                            desc: ArrowDownZA,
                        }}
                    />
                ),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-[length:var(--data-tabe-font-size-default)] font-medium">{formatDate(appt.createdAt)}</span>
                        <span className="text-secondary text-[length:var(--data-tabe-font-size-secondary)]">{formatTime(appt.createdAt)}</span>
                    </div>
                ),
                width: { kind: "auto", whitespace: "nowrap" },
            },
        );

        if (hasAnyAction) {
            cols.push({
                id: 'actions',
                headerRenderFn: () => "",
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
    }, [t, showDoctorColumn, hasAnyAction, showPatientColumn, showViewAppt, showCancelAppt, showRescheduleAppt, showViewReports, onViewAppt, onCancelAppt, onRescheduleAppt, onUploadReports, patientNameSort, doctorNameSort, apptDateSort, createdDateSort, onSortChange]);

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
                            appError={appError}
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
    const { t, showViewAppt, showCancelAppt, showRescheduleAppt, showViewReports, canManageExpiredAppt, onViewAppt, onCancelAppt, onRescheduleAppt, onUploadReports } = props;
    const actions = [];
    const isExpired = appt.derivedStatus === ApptDerivedStatus.EXPIRED;
    const canAccessReports = isReportsAccessibleInThisState(appt.status, isExpired);
    const canUploadReports = isReportsUploadableInThisState(appt.status, isExpired);
    const canManageExpired = isExpired && canManageExpiredAppt;

    if (showViewAppt) actions.push({ label: t("apptListTable.actionView", { ns: apptMgmtNamespace }), icon: Edit, onClick: () => onViewAppt(appt.apptId) });
    if (showCancelAppt && isCancellableInThisState(appt.status) && !isExpired) actions.push({ label: t("apptListTable.actionCancel", { ns: apptMgmtNamespace }), icon: X, onClick: () => onCancelAppt(appt.apptId) });
    if (showCancelAppt && isCancellableInThisState(appt.status) && canManageExpired) actions.push({ label: t("apptListTable.actionCancel", { ns: apptMgmtNamespace }), icon: X, onClick: () => onCancelAppt(appt.apptId) });
    if (showRescheduleAppt && isReschedulableInThisState(appt.status) && !isExpired) actions.push({ label: t("apptListTable.actionReschedule", { ns: apptMgmtNamespace }), icon: RotateCcw, onClick: () => onRescheduleAppt(appt.apptId) });
    if (showRescheduleAppt && isReschedulableInThisState(appt.status) && canManageExpired) actions.push({ label: t("apptListTable.actionReschedule", { ns: apptMgmtNamespace }), icon: RotateCcw, onClick: () => onRescheduleAppt(appt.apptId) });
    if (showViewReports && canAccessReports) actions.push({
        label: t(canUploadReports ? "actions.uploadReports" : "actions.viewReports", { ns: apptBaseNamespace }),
        icon: UploadCloud,
        onClick: () => onUploadReports(appt.apptId)
    });
    return actions.length ? <ActionCell actions={actions} /> : null;
}
