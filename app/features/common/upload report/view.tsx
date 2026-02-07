import React, { useEffect, useState, useMemo } from "react";
import { observer, Observer } from "mobx-react-lite";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button";
import { Card } from "@/ui/components/card-new/card-new";
import { Plus, FileText, Loader2, Edit, Trash2 } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { UploadFileModal } from "./uploadfilemodal";
import { useUploadFileStore } from "./context";
import { patientNamespace } from "@/i18n/namespaces";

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

    return (
        <>
            <div className="flex-1 overflow-auto p-3">
                <div className="flex flex-col sm:bg-surface sm:rounded-xl  sm:border-default sm:shadow-sm">
                    <ReportSectionHeader onAdd={handleOpenModal} />

                    {store.isLoading ? (
                        <ReportLoadingState />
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
                title="Delete Report"
                description="Are you sure you want to delete this report?"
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

function ReportSectionHeader({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex justify-between items-center p-2 mb-2 sm:mb-0 border-b border-default sm:border-none">
            <h3 className="text-base font-bold flex items-center gap-1">Uploaded Reports</h3>
            <Button onClick={onAdd} size="sm" className="sm:size-default">
                <Plus className="h-4 w-4 mr-1 sm:mr-2" />
                Add Report
            </Button>
        </div>
    );
}

function ReportLoadingState() {
    return (
        <div className="flex justify-center py-10">
            <Loader2 className="h-6 w-6 animate-spin" />
        </div>
    );
}

function ReportEmptyState({ onAdd }: { onAdd: () => void }) {
    return (
        <div className="flex flex-col items-center py-12 px-4">
            <div className="w-16 h-16 mb-4 rounded-full  flex items-center justify-center">
                <FileText className="h-8 w-8 text-secondary" />
            </div>
            <h4 className="text-lg font-medium text-secondary mb-2">No reports uploaded</h4>
            <p className="text-sm text-secondary text-center mb-6">
                Upload medical reports, test results, or scans for this appointment
            </p>
            <Button onClick={onAdd} className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Add Your First Report
            </Button>
        </div>
    );
}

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
                        getError={() => new Error(store.globalError || "Failed to load")}
                        getData={() => store.rows}
                        errorRenderFn={() => (
                            <DataTableError
                                message={store.globalError || "Error"}
                                retryOptions={{ onRetry: () => handleReportSaved() }}
                            />
                        )}
                        loadingRenderFn={() => <div className="p-4">Loading...</div>}
                        emptyRenderFn={() => <DataTableEmpty description={"No reports uploaded"} />}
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

function ReportMobileCard({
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
}) {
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
                    <span className="font-medium text-default">Test Done Date</span> :{" "}
                    {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
                </div>
                <div>
                    <span className="font-medium text-default shrink-0">
                        Facility
                    </span>
                    <span className="text-secondary max-w-full whitespace-normal break-words overflow-wrap-anywhere">
                        : {row.facilityName || "-"}
                    </span>
                </div>


                {/* File Link */}
                {fileName && row.id && (
                    <div className="flex items-center gap-1">
                        <span className="font-medium text-default">File</span> :{" "}
                        <Button
                            variant="link"
                            size="sm"
                            onClick={onOpenFile}
                            className="p-0 h-auto flex items-center gap-1.5 text-primary hover:underline font-normal text-sm"
                        >
                            <FileText className="h-4 w-4" />
                            <span className="truncate max-w-[200px]">{fileName}</span>
                        </Button>
                    </div>
                )}
            </div>

            {/* Footer Actions */}
            <div className="mt-4 flex gap-2">
                <Button
                    variant="secondary"
                    className="flex-1"
                    onClick={onEdit}
                >
                    <Edit className="h-4 w-4 mr-2" />
                    Edit
                </Button>
                <Button
                    variant="destructive-soft"
                    className="flex-1"
                    onClick={onDelete}
                >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                </Button>
            </div>
        </div>
    );
}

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
                headerRenderFn: () => "Report Type",
                cellRenderFn: (r) => <TwoColCell primaryText={r.reportType} />,
                width: { kind: "flex", weight: 1, min: 150 },
            },
            {
                id: "dateOfTest",
                headerRenderFn: () => "Performed Date",
                cellRenderFn: (r) => (r.dateOfTest ? formatDate(r.dateOfTest) : "-"),
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "reportName",
                headerRenderFn: () => "Reports",
                cellRenderFn: (r) =>
                    r.id ? (
                        <Button
                            variant="link"
                            size="sm"
                            onClick={() => store.openReport(r.id)}
                            className="block w-full max-w-[260px] text-start text-primary hover:underline truncate"
                        >

                            {r.reportOriginalName || r.fileName || "Report"}
                        </Button>
                    ) : (
                        <span className="text-secondary">Not uploaded</span>
                    ),
                width: { kind: "flex", weight: 1, min: 180 },
            },
            {
                id: "facility",
                headerRenderFn: () => "Hospital/Facility Name",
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
                headerRenderFn: () => "Actions",
                cellRenderFn: (r) => (
                    <ActionCell
                        actions={[
                            { label: "Edit", icon: Edit, onClick: () => handleEditReport(r) },
                            { label: "Delete", icon: Trash2, variant: "destructive", onClick: () => onDelete(r.id) },
                        ]}
                    />
                ),
                width: { kind: "flex", weight: 0, min: 120 },
            },
        ],
        [store, onDelete] // Removed handleEditReport from dependency as it's defined inside
    );
}

/* ========================================================================
   #endregion
======================================================================== */

