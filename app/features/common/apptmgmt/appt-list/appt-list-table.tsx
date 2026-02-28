import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from '@/core/utils/date-fmt';
import { formatFullName } from '@/core/utils/name';
import type { ApptListItem } from '@/domain/appt/models/appt-list-item';
import { ApptDerivedPaymentStatus, apptPaymentStatusFilterOptions } from '@/domain/appt/models/appt-derived-statuses';
import { MedicalRecordsStatus, medicalRecordsStatusFilterOptions } from '@/domain/appt/models/medical-records-status';
import { isCancellableInThisState, isReportsAccessibleInThisState, isReschedulableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { formatHashedId } from '@/domain/common/utils/format-hashed-id';
import { ApptDerivedStatusBadge, ApptPaymentDerivedStatusBadge } from '@/features/shared/components/badges/appt-status-badge';
import { ReportsStatusBadge } from '@/features/shared/components/badges/reports-status-badge';
import { AscDescSort, AscDescSortValue, DateRangeSelector, DateRangeSortValue, MultiSelectFilter } from '@/features/shared/components/datatable';
import { DataTable, DataTableFooter, type ColumnDef } from '@/features/shared/components/datatable';
import { DataTableEmpty, DataTableError } from '@/features/shared/components/datatable/components';
import { ActionCell } from '@/features/shared/components/table-cells/action-cell';
import { apptMgmtNamespace } from "@/i18n/namespaces";
import { serverFileUrlSafe } from "@/infra/api/server-file";
import { Avatar } from "@/ui/components/avatar";
import { cn } from "@/ui/utils/cn";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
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

    onViewAppt: (apptId: string) => void;
    onCancelAppt: (apptId: string) => void;
    onRescheduleAppt: (apptId: string) => void;
    onUploadReports: (apptId: string) => void;

    // Sorting props
    patientNameSort: SortDirection | null;
    doctorNameSort: SortDirection | null;
    onSortChange: (field: 'patientName' | 'doctorName', direction: SortDirection | null) => void;

    // Date filter props
    apptDateRange: { dateRange: { startDate: Date; endDate: Date } | null; sort: DateRangeSortValue } | null;
    onApptDateFilterChange: (result: { dateRange: { startDate: Date; endDate: Date } | null; sort: DateRangeSortValue } | null) => void;
    createdDateRange: { dateRange: { startDate: Date; endDate: Date } | null; sort: DateRangeSortValue } | null;
    onCreatedDateFilterChange: (result: { dateRange: { startDate: Date; endDate: Date } | null; sort: DateRangeSortValue } | null) => void;

    // Payment status filter props
    paymentStatusFilter?: ApptDerivedPaymentStatus[];
    onPaymentStatusFilterChange: (statuses: ApptDerivedPaymentStatus[] | null) => void;

    // Medical records status filter props
    medicalRecordsStatusFilter?: MedicalRecordsStatus[];
    onMedicalRecordsStatusFilterChange: (statuses: MedicalRecordsStatus[] | null) => void;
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
        onSortChange,
        apptDateRange,
        onApptDateFilterChange,
        createdDateRange,
        onCreatedDateFilterChange,
        paymentStatusFilter,
        onPaymentStatusFilterChange,
        medicalRecordsStatusFilter,
        onMedicalRecordsStatusFilterChange,
    } = props;

    // Check if any action is visible (based on permissions/config)
    const hasAnyAction = showViewAppt || showCancelAppt || showRescheduleAppt || showViewReports;

    const columns = useMemo((): ColumnDef<ApptListItem>[] => {
        const cols: ColumnDef<ApptListItem>[] = [];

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
                    <div className="flex flex-row gap-2 items-center">
                        <Avatar
                            id={appt.patientId}
                            name={appt.patientName}
                            imageUrl={serverFileUrlSafe(appt.patientProfilePictureUrl)}
                        />
                        <div className="flex flex-col gap-0.5 justify-center">
                            <span className="text-default font-medium">{appt.patientName}</span>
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
                cellRenderFn: (appt) => {
                    const doctorFullName = formatFullName(appt.doctorFirstName, appt.doctorLastName, appt.doctorSalutation);
                    return (
                        <div className="flex flex-row gap-2 items-center">
                            <Avatar
                                id={appt.doctorId}
                                name={appt.doctorFirstName}
                                imageUrl={serverFileUrlSafe(appt.doctorProfilePictureUrl)} />
                            <div className="flex flex-col gap-0.5 justify-center min-w-0">
                                <span className="text-default font-medium truncate">{doctorFullName}</span>
                                <span className="text-secondary text-sm-m truncate" title={appt.doctorSpeciality ?? undefined}>{appt.doctorSpeciality}</span>
                            </div>
                        </div>
                    );
                },
                width: { kind: "auto", whitespace: "nowrap", max: 250 },
            });
        }

        cols.push(
            {
                id: 'apptDateTime',
                headerRenderFn: () => t("apptListTable.appointmentDate", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <DateRangeSelector
                        heading="Appointment Date"
                        sortLabel="Sort By"
                        value={apptDateRange ?? undefined}
                        onDateRangeSelected={onApptDateFilterChange}
                    />
                ),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-default font-medium">{formatDate(appt.slotStartsAt)}</span>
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
                headerTrailing: (
                    <MultiSelectFilter<ApptDerivedPaymentStatus>
                        heading="Payment Status"
                        options={apptPaymentStatusFilterOptions}
                        value={paymentStatusFilter}
                        onFilterSelected={onPaymentStatusFilterChange}
                    />
                ),
                cellRenderFn: (appt) => <div className="flex"><ApptPaymentDerivedStatusBadge
                    status={appt.derivedPaymentStatus}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'reports',
                headerRenderFn: () => t("apptListTable.reports", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <MultiSelectFilter<MedicalRecordsStatus>
                        heading="Reports Status"
                        options={medicalRecordsStatusFilterOptions}
                        value={medicalRecordsStatusFilter}
                        onFilterSelected={onMedicalRecordsStatusFilterChange}
                    />
                ),
                cellRenderFn: (appt) => <div className="flex"><ReportsStatusBadge
                    medicalRecordsStatus={appt.medicalRecordsStatus}
                /></div>,
                width: { kind: "auto", whitespace: "nowrap" },
            },
            {
                id: 'createdAt',
                headerRenderFn: () => t("apptListTable.createdAt", { ns: apptMgmtNamespace }),
                headerTrailing: (
                    <DateRangeSelector
                        heading="Created Date"
                        sortLabel="Sort By"
                        value={createdDateRange ?? undefined}
                        onDateRangeSelected={onCreatedDateFilterChange}
                    />
                ),
                cellRenderFn: (appt) => (
                    <div className="flex flex-col gap-1">
                        <span className="text-default font-medium">{formatDate(appt.createdAt)}</span>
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
    }, [t, showDoctorColumn, hasAnyAction, showPatientColumn, showViewAppt, showCancelAppt, showRescheduleAppt, showViewReports, onViewAppt, onCancelAppt, onRescheduleAppt, onUploadReports, patientNameSort, doctorNameSort, onSortChange, apptDateRange, onApptDateFilterChange, createdDateRange, onCreatedDateFilterChange, paymentStatusFilter, onPaymentStatusFilterChange, medicalRecordsStatusFilter, onMedicalRecordsStatusFilterChange]);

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
    if (showViewReports && isReportsAccessibleInThisState(appt.status)) actions.push({ label: t("apptListTable.actionUploadReports", { ns: apptMgmtNamespace }), icon: UploadCloud, onClick: () => onUploadReports(appt.apptId) });
    return actions.length ? <ActionCell actions={actions} /> : null;
}