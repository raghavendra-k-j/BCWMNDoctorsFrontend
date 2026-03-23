import { toAppError } from '@/core/error/app-error-factory';
import { formatDate } from "@/core/utils/date-fmt";
import { isReportsAccessibleInThisState, isReportsUploadableInThisState } from "@/domain/appt/utils/appt-common-utils";
import { useSessionStore } from "@/features/session/context";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { canCreateMedicalReport, canDeleteMedicalReport, canEditMedicalReport } from "@/features/shared/permissions";
import { patientNamespace } from "@/i18n/namespaces";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button";
import { Edit, FileText, Loader2, Plus, Trash2 } from "lucide-react";
import { observer, Observer } from "mobx-react-lite";
import React, { useEffect, useMemo, useState } from "react";
import { useUploadFileStore } from "./context";
import { UploadFileModal } from "./uploadfilemodal";

/* ========================================================================
   #region Main Component
======================================================================== */

interface UploadReportViewProps {
    id: string;
    patientId: string;
}

export const UploadReportView: React.FC<UploadReportViewProps> = observer(({ id, patientId }) => {
    const store = useUploadFileStore();

    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [reportToDelete, setReportToDelete] = useState<number | null>(null);

    useEffect(() => {
        store.init(id, patientId);
    }, [id, patientId, store]);

    const handleOpenModal = () => {
        store.resetModal();
        store.setIsModalOpen(true);
    };

    const handleDeleteReport = (rowId: number) => {
        setReportToDelete(rowId);
        setDeleteDialogOpen(true);
    };

    const confirmDeleteReport = async () => {
        if (!reportToDelete) return;
        const success = await store.removeRowFromServer(reportToDelete);
        if (success) {
            setDeleteDialogOpen(false);
            setReportToDelete(null);
        }
    };

    const handleReportSaved = () => {
        store.loadData();
    };

    const isAccessible = store.appointment ? isReportsAccessibleInThisState(store.appointment.status, store.appointment.isExpired) : true;

    return (
        <>
            <div className="flex-1 overflow-auto p-3">
                <div className="flex flex-col sm:bg-surface sm:rounded-xl  sm:border-default sm:shadow-sm">
                    <ReportSectionHeader onAdd={handleOpenModal} />

                    {store.isLoading ? (
                        <ReportLoadingState />
                    ) : !isAccessible ? (
                        <div className="flex flex-col items-center py-12 px-4">
                            <div className="w-16 h-16 mb-4 rounded-full  flex items-center justify-center">
                                <FileText className="h-8 w-8 text-secondary" />
                            </div>
                            <h4 className="text-lg font-medium text-secondary mb-2">
                                {store.t("no_reports_available", { ns: patientNamespace, defaultValue: "Reports Unavailable" })}
                            </h4>
                            <p className="text-sm text-secondary text-center mb-6">
                                {store.t("reports_restricted_description", { ns: patientNamespace, defaultValue: "Reports are only accessible for confirmed, completed, or expired appointments." })}
                            </p>
                        </div>
                    ) : store.rows.length === 0 ? (
                        <ReportEmptyState onAdd={handleOpenModal} />
                    ) : (
                        <>
                            <ReportDesktopTable onDelete={handleDeleteReport} />
                            <ReportMobileList onDelete={handleDeleteReport} />
                        </>
                    )}
                </div>
            </div>

            <UploadFileModal onSave={handleReportSaved} />

            <DeleteConfirmationDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                title={store.t("delete_report_title", { ns: patientNamespace })}
                description={store.t("delete_report_description", { ns: patientNamespace })}
                onConfirm={confirmDeleteReport}
            />
        </>
    );
});

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Shared Components (Header, Loading, Empty)
======================================================================== */

const ReportSectionHeader = observer(({ onAdd }: { onAdd: () => void }) => {
    const store = useUploadFileStore();
    const sessionStore = useSessionStore();
    const canCreate = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canCreateMedicalReport(sessionStore.adminUser.sessionRole));

    return (
        <div className="flex justify-between items-center p-2 mb-2 sm:mb-0 border-b border-default sm:border-none">
            <h3 className="text-base font-bold flex items-center gap-1">
                {store.t("uploaded_reports_header", { ns: patientNamespace })}
            </h3>
            {store.appointment && isReportsUploadableInThisState(store.appointment.status, store.appointment.isExpired) && canCreate && (
                <Button onClick={onAdd} size="sm" className="sm:size-default">
                    <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                    {store.t("add_report_button", { ns: patientNamespace })}
                </Button>
            )}
        </div>
    );
});

function ReportLoadingState() {
    return (
        <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin" />
        </div>
    );
}

const ReportEmptyState = observer(({ onAdd }: { onAdd: () => void }) => {
    const store = useUploadFileStore();
    const sessionStore = useSessionStore();
    const canCreate = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canCreateMedicalReport(sessionStore.adminUser.sessionRole));

    return (
        <div className="flex flex-col items-center py-12 px-4">
            <div className="w-16 h-16 mb-4 rounded-full  flex items-center justify-center">
                <FileText className="h-8 w-8 text-secondary" />
            </div>
            <h4 className="text-lg font-medium text-secondary mb-2">
                {store.t("no_reports_uploaded", { ns: patientNamespace })}
            </h4>
            <p className="text-sm text-secondary text-center mb-6">
                {store.t("upload_reports_description", { ns: patientNamespace })}
            </p>
            {store.appointment && isReportsUploadableInThisState(store.appointment.status, store.appointment.isExpired) && canCreate && (
                <Button onClick={onAdd} className="flex items-center gap-2">
                    <Plus className="h-4 w-4" /> {store.t("add_first_report", { ns: patientNamespace })}
                </Button>
            )}
        </div>
    );
});

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Desktop Components
======================================================================== */

function ReportDesktopTable({ onDelete }: { onDelete: (id: number) => void }) {
    const store = useUploadFileStore();
    const columns = useReportColumns({ onDelete });

    const handleReportSaved = () => {
        store.loadData();
    };

    return (
        <div className="hidden sm:flex flex-col min-h-0 flex-1">
            <Observer>
                {() => (

                    <DataTable
                        columns={columns}
                        isInit={() => false}
                        isLoading={() => store.isLoading}
                        isError={() => !!store.globalError}
                        isLoaded={() => !store.isLoading && !store.globalError}
                        getError={() => new Error(store.globalError || store.t("data_error", { ns: patientNamespace }))}
                        getData={() => store.rows}
                        errorRenderFn={(error) => {
                            const appError = toAppError(error);
                            return (
                                <DataTableError
                                    message={store.globalError || appError.message || store.t("data_error", { ns: patientNamespace })}
                                    appError={appError}
                                    retryOptions={{ onRetry: () => handleReportSaved() }}
                                />
                            );
                        }}
                        loadingRenderFn={() => <div className="p-4">{store.t("loading", { ns: patientNamespace })}</div>}
                        emptyRenderFn={() => <DataTableEmpty description={store.t("no_reports_uploaded", { ns: patientNamespace })} />}
                    />

                )}
            </Observer>
        </div>
    );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Mobile Components
======================================================================== */

function ReportMobileList({ onDelete }: { onDelete: (id: number) => void }) {
    const store = useUploadFileStore();

    const handleEditReport = (row: typeof store.rows[0]) => {
        store.loadReportDetailsAndEdit(row.id);
    };

    return (
        <div className="block sm:hidden space-y-3 py-2">
            {store.rows.map((row, i) => (
                <ReportMobileCard
                    key={row.id}
                    row={row}
                    index={i}
                    onEdit={() => handleEditReport(row)}
                    onDelete={() => onDelete(row.id)}
                    onOpenFile={() => store.openReport(row.id)}
                />
            ))}
        </div>
    );
}

const ReportMobileCard = observer(({
    row,
    index,
    onEdit,
    onDelete,
    onOpenFile,
}: {
    row: any;
    index: number;
    onEdit: () => void;
    onDelete: () => void;
    onOpenFile: () => void;
}) => {
    const store = useUploadFileStore();
    const fileName =
        row.reportOriginalName || row.fileName || (row.files?.length > 0 ? row.files[0].name : null);

    return (
        <div className="bg-white rounded-xl border-default shadow-sm p-4">
            {/* Header */}
            <div className="flex items-center justify-between h-10 border-b border-default mb-3">
                <div className="font-semibold text-base">
                    #{index + 1} - {row.reportType}
                </div>
            </div>

            {/* Details */}
            <div className="text-sm text-secondary space-y-2">
                <div>
                    <span className="font-medium text-default">
                        {store.t("test_done_date", { ns: patientNamespace })}
                    </span> :{" "}
                    {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
                </div>
                <div>
                    <span className="font-medium text-default shrink-0">
                        {store.t("facility_label", { ns: patientNamespace })}
                    </span>
                    <span className="text-secondary max-w-full whitespace-normal break-words overflow-wrap-anywhere">
                        : {row.facilityName || "-"}
                    </span>
                </div>


                {/* File Link */}
                {fileName && row.id && (
                    <div className="flex items-center gap-1">
                        <span className="font-medium text-default">
                            {store.t("file_label", { ns: patientNamespace })}
                        </span> :{" "}
                        <button
                            onClick={onOpenFile}
                            className="p-0 h-auto flex items-center gap-1.5 text-primary hover:underline font-normal text-sm"
                        >
                            <FileText className="h-4 w-4" />
                            <span className="truncate max-w-[200px]">{fileName}</span>
                        </button>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            {(() => {
                if (!store.appointment || !isReportsUploadableInThisState(store.appointment.status, store.appointment.isExpired)) return null;

                const sessionStore = useSessionStore();
                const canEdit = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canEditMedicalReport(sessionStore.adminUser.sessionRole));
                const canDelete = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canDeleteMedicalReport(sessionStore.adminUser.sessionRole));

                if (!canEdit && !canDelete) return null;

                return (
                    <div className="mt-4 flex gap-2">
                        {canEdit && (
                            <Button
                                variant="secondary"
                                className="flex-1"
                                onClick={onEdit}
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                {store.t("edit_label", { ns: patientNamespace })}
                            </Button>
                        )}
                        {canDelete && (
                            <Button
                                variant="destructive-soft"
                                className="flex-1"
                                onClick={onDelete}
                            >
                                <Trash2 className="h-4 w-4 mr-2" />
                                {store.t("delete_label", { ns: patientNamespace })}
                            </Button>
                        )}
                    </div>
                );
            })()}
        </div>
    );
});

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Columns
======================================================================== */

function useReportColumns({ onDelete }: { onDelete: (id: number) => void }) {
    const store = useUploadFileStore();

    const handleEditReport = (row: typeof store.rows[0]) => {
        store.loadReportDetailsAndEdit(row.id);
    };

    return useMemo<ColumnDef<typeof store.rows[0]>[]>(
        () => [
            {
                id: "reportType",
                headerRenderFn: () => store.t("report_type", { ns: patientNamespace }),
                cellRenderFn: (r) => <TwoColCell primaryText={r.reportType} />,
                width: { kind: "flex", weight: 1, min: 150 },
            },
            {
                id: "dateOfTest",
                headerRenderFn: () => store.t("done_at", { ns: patientNamespace }),
                cellRenderFn: (r) => (r.dateOfTest ? formatDate(r.dateOfTest) : "-"),
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "reportName",
                headerRenderFn: () => store.t("report_name", { ns: patientNamespace }),
                cellRenderFn: (r) =>
                    r.id ? (
                        <button
                            onClick={() => store.openReport(r.id)}
                            className="block w-full max-w-[260px] text-start text-primary hover:underline truncate"
                        >

                            {r.reportOriginalName || r.fileName || store.t("report_label", { ns: patientNamespace })}
                        </button>
                    ) : (
                        <span className="text-secondary">
                            {store.t("report_not_uploaded", { ns: patientNamespace })}
                        </span>
                    ),
                width: { kind: "flex", weight: 1, min: 180 },
            },
            {
                id: "facility",
                headerRenderFn: () => store.t("facility_name", { ns: patientNamespace }),
                cellRenderFn: (r) => (
                    <div
                        className="max-w-[200px] whitespace-normal break-all"
                    >
                        {r.facilityName || "-"}
                    </div>
                ),
                width: { kind: "flex", weight: 1, min: 160, max: 200 },
            },


            {
                id: "actions",
                headerRenderFn: () => store.t("actions_label", { ns: patientNamespace }),
                cellRenderFn: (r) => {
                    const sessionStore = useSessionStore();
                    const canEdit = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canEditMedicalReport(sessionStore.adminUser.sessionRole));
                    const canDelete = sessionStore.isPatientLoggedIn || (sessionStore.isAdminLoggedIn && canDeleteMedicalReport(sessionStore.adminUser.sessionRole));

                    return store.appointment && isReportsUploadableInThisState(store.appointment.status, store.appointment.isExpired) && (canEdit || canDelete) ? (
                        <ActionCell
                            actions={[
                                ...(canEdit ? [{ label: store.t("edit_label", { ns: patientNamespace }), icon: Edit, onClick: () => handleEditReport(r) }] : []),
                                ...(canDelete ? [{ label: store.t("delete_label", { ns: patientNamespace }), icon: Trash2, variant: "destructive" as const, onClick: () => onDelete(r.id) }] : []),
                            ]}
                        />
                    ) : null;
                },
                width: { kind: "flex", weight: 0, min: 120 },
            },
        ],
        [store, onDelete] // Removed handleEditReport from dependency as it's defined inside
    );
}

/* ========================================================================
   #endregion
======================================================================== */

