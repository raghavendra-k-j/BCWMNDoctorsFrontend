import React, { useEffect, useState } from "react";
import { observer, Observer } from "mobx-react-lite";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card-new/card-new";
import { Plus, FileText, Loader2, Edit, Trash2 } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { UploadFileModal } from "./uploadfilemodal";
import { useUploadFileStore } from "./context";

/* ------------------------ MOBILE CARD ------------------------------ */

function MobileReportCard({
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
        <div className="bg-white rounded-xl border shadow-sm p-4 space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="font-semibold text-base">
                    #{index + 1}
                </div>

                <ActionCell
                    actions={[
                        {
                            label: "Edit",
                            icon: Edit,
                            onClick: onEdit,
                        },
                        {
                            label: "Delete",
                            icon: Trash2,
                            variant: "destructive",
                            onClick: onDelete,
                        },
                    ]}
                />
            </div>

            {/* Details */}
            <div className="text-sm text-secondary space-y-1">
                <div>
                    <span className="font-medium">Report Type:</span>{" "}
                    {row.reportTypeLabel}
                </div>
                <div>
                    <span className="font-medium">Test Date:</span>{" "}
                    {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
                </div>
                <div>
                    <span className="font-medium">Facility:</span>{" "}
                    {row.facilityName || "-"}
                </div>
            </div>

            {/* File */}
            {fileName && row.id && (
                <button
                    onClick={onOpenFile}
                    className="flex items-center gap-2 text-primary hover:underline text-sm"
                >
                    <FileText className="h-4 w-4" />
                    <span className="truncate">{fileName}</span>
                </button>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */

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

    const handleEditReport = (row: typeof store.rows[0]) => {
        store.setEditingReport(row);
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

    const columns = React.useMemo<ColumnDef<typeof store.rows[0]>[]>(
        () => [
            {
                id: "reportType",
                headerRenderFn: () => "Report Type",
                cellRenderFn: (r) => <TwoColCell primaryText={r.reportTypeLabel} />,
                width: { kind: "flex", weight: 1, min: 150 },
            },
            {
                id: "reportName",
                headerRenderFn: () => "Report",
                cellRenderFn: (r) =>
                    r.id ? (
                        <button
                            onClick={() => store.openReport(r.id)}
                            className="flex items-center gap-1 text-primary hover:underline"
                        >
                            <FileText className="h-3 w-3" />
                            {r.reportOriginalName || r.fileName || "Report"}
                        </button>
                    ) : (
                        <span className="text-secondary">Not uploaded</span>
                    ),
                width: { kind: "flex", weight: 1, min: 180 },
            },
            {
                id: "dateOfTest",
                headerRenderFn: () => "Test Date",
                cellRenderFn: (r) => (r.dateOfTest ? formatDate(r.dateOfTest) : "-"),
                width: { kind: "flex", weight: 1, min: 120 },
            },
            {
                id: "facility",
                headerRenderFn: () => "Facility",
                cellRenderFn: (r) => r.facilityName || "-",
                width: { kind: "flex", weight: 1, min: 160 },
            },
            {
                id: "actions",
                headerRenderFn: () => "Actions",
                cellRenderFn: (r) => (
                    <ActionCell
                        actions={[
                            { label: "Edit", icon: Edit, onClick: () => handleEditReport(r) },
                            { label: "Delete", icon: Trash2, variant: "destructive", onClick: () => handleDeleteReport(r.id) },
                        ]}
                    />
                ),
                width: { kind: "flex", weight: 0, min: 120 },
            },
        ],
        [store, handleEditReport, handleDeleteReport]
    );

    return (
        <>
            <div className="flex-1 overflow-auto p-3 ">
                <Card className=" md:p-4">
                    <div className="flex justify-between">
                        <h3 className="text-lg font-semibold">Uploaded Reports</h3>
                        <Button onClick={handleOpenModal}>
                            <Plus className="h-4 w-4 mr-2" />
                            Add Report
                        </Button>
                    </div>

                    {store.isLoading ? (
                        <div className="flex justify-center py-10">
                            <Loader2 className="h-6 w-6 animate-spin" />
                        </div>
                    ) : store.rows.length === 0 ? (
                        <div className="flex flex-col items-center py-12 px-4">
                            <div className="w-16 h-16 mb-4 rounded-full  flex items-center justify-center">
                                <FileText className="h-8 w-8 text-secondary" />
                            </div>
                            <h4 className="text-lg font-medium text-secondary mb-2">No reports uploaded</h4>
                            <p className="text-sm text-secondary text-center mb-6">
                                Upload medical reports, test results, or scans for this appointment
                            </p>
                            <Button onClick={handleOpenModal} className="flex items-center gap-2">
                                <Plus className="h-4 w-4" /> Add Your First Report
                            </Button>
                        </div>
                    ) : (
                        <>
                            {/* ================= DESKTOP TABLE ================= */}
                            <div className="hidden sm:flex flex-col min-h-0 flex-1">
                                <Observer>
                                    {() => (
                                        <AdminDataTableContainer wrapperClassName="p-0" cardClassName="bg-transparent shadow-none border-none">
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
                                        </AdminDataTableContainer>
                                    )}
                                </Observer>
                            </div>

                            {/* ================= MOBILE VIEW ================= */}
                            <div className="block sm:hidden space-y-3">
                                {store.rows.map((row, i) => (
                                    <MobileReportCard
                                        key={row.id}
                                        row={row}
                                        index={i}
                                        onEdit={() => handleEditReport(row)}
                                        onDelete={() => handleDeleteReport(row.id)}
                                        onOpenFile={() => store.openReport(row.id)}
                                    />
                                ))}
                            </div>
                        </>
                    )}
                </Card>
            </div>

            {/* Modals */}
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
