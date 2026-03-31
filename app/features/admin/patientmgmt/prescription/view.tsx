import { toAppError } from "@/core/error/app-error-factory";
import { DataTableEmpty, DataTableError, DataTableLoader } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";
import { infoToast } from "@/ui/components/toast";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { usePrescriptionMetaData } from "./metadata-context";
import type { PrescriptionEditable } from "./models";
import { PrescriptionDataContext, PrescriptionDataStore, usePrescriptionDataStore } from "./store";
import { fmtPrescriptionDuration } from "./upsert/transcription-util";
import { PrescriptionUpsertModel } from "./upsert/upsert-view";

//Root component for the prescription view
// Code Review: COMPLETED
export function PrescriptionView({ store }: { store: PrescriptionDataStore }) {
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);
    // Load data when the component mounts
    useEffect(() => {
        store.mount();
        return () => {
            store.unmount();
        };
    }, [store]);

    return (
        <PrescriptionDataContext.Provider value={store}>
            <PrescriptionTable />
            {/* Edit Modal */}
            <Observer>
                {() => {
                    if (!store.isUpsertModalOpen || store.readOnly) {
                        return null;
                    }
                    return (
                        <PrescriptionUpsertModel
                            existingPrescription={store.editingPrescription}
                            onClose={() => store.closeUpsertModal()}
                            onSave={(data: PrescriptionEditable, isEdit: boolean) => store.upsertPrescription(data, isEdit)}
                            onCommitQueue={(items: PrescriptionEditable[]) => store.commitQueueItems(items)}
                            onUnsavedChangesChange={(hasUnsavedChanges) => store.setDraftUnsavedChanges(hasUnsavedChanges)}
                        />
                    );
                }}
            </Observer>
        </PrescriptionDataContext.Provider>
    );
}
//#endregion

//Prescription Content Component
// Code Review: COMPLETED
function PrescriptionTable() {
    const store = usePrescriptionDataStore();
    const { t } = usePrescriptionMetaData();
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [prescriptionToDelete, setPrescriptionToDelete] = useState<PrescriptionEditable | null>(null);

    const handleDeleteClick = (p: PrescriptionEditable) => {
        if (store.readOnly) return;
        if (p.prescriptionId !== null) {
            infoToast(t("dataListLabels.cannotDeleteSaved", { ns: medicalPrescriptionNamespace }), {
                description: t("dataListLabels.cannotDeleteSavedDescription", { ns: medicalPrescriptionNamespace })
            });
            return;
        }
        setPrescriptionToDelete(p);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = () => {
        if (prescriptionToDelete) {
            store.deletePrescription(prescriptionToDelete);
        }
        setDeleteConfirmOpen(false);
        setPrescriptionToDelete(null);
    };

    const columns: ColumnDef<PrescriptionEditable>[] = useMemo(() => [
        {
            id: "medicineName",
            headerRenderFn: () => t("dataListLabels.medicineName", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={p.medicineName}
                label={t("dataListLabels.medicineName", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "dose",
            headerRenderFn: () => t("dataListLabels.dose", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={p.dose}
                label={t("dataListLabels.dose", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "whenToTake",
            headerRenderFn: () => t("dataListLabels.whenToTake", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={p.intakeTime?.label || ""}
                label={t("dataListLabels.whenToTake", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "frequency",
            headerRenderFn: () => t("dataListLabels.frequency", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={p.frequency}
                label={t("dataListLabels.frequency", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "duration",
            headerRenderFn: () => t("dataListLabels.duration", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={fmtPrescriptionDuration(p.duration, p.durationUnit)}
                label={t("dataListLabels.duration", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "instructions",
            headerRenderFn: () => t("dataListLabels.instructions", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => <OverflowCell
                text={p.instructions}
                label={t("dataListLabels.instructions", { ns: medicalPrescriptionNamespace })}
            />,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "actions",
            headerRenderFn: () => "",
            cellRenderFn: (p) => {
                if (store.readOnly) return null;
                const actions = [
                    {
                        label: t("actions.edit", { ns: baseNamespace }),
                        icon: Edit,
                        onClick: () => store.openEditModal(p),
                    },
                    {
                        label: t("actions.delete", { ns: baseNamespace }),
                        icon: Trash2,
                        onClick: () => handleDeleteClick(p),
                        variant: "destructive" as const,
                    },
                ];
                return <ActionCell actions={actions} />;
            },
            width: { kind: "fixed", value: 80 },
            sticky: "right",
        },
    ], [store.readOnly, t]);

    return (
        <>
            <Observer>
                {() => {
                    const emptyDescription = store.emptyStateMessage || t("dataListLabels.noDataFound", { ns: medicalPrescriptionNamespace });
                    return (
                        <DataTable
                            onRowClick={(p) => !store.readOnly && store.openEditModal(p)}
                            columns={columns}
                            isInit={() => store.loadState.isInit}
                            isLoading={() => store.loadState.isLoading}
                            isError={() => store.loadState.isError}
                            isLoaded={() => store.loadState.isLoaded}
                            getError={() => store.loadState.error}
                            getData={() => store.editableList}
                            emptyRenderFn={() => <DataTableEmpty description={emptyDescription} />}
                            loadingRenderFn={() => <DataTableLoader />}
                            errorRenderFn={(error) => {
                                const appError = toAppError(error);
                                return (
                                    <DataTableError
                                        message={appError.message}
                                        description={appError.description}
                                        appError={appError}
                                        retryOptions={{
                                            label: t("actions.retry", { ns: baseNamespace }),
                                            onRetry: () => store.loadData(),
                                        }}
                                    />
                                );
                            }} />
                    );
                }}
            </Observer>

            {!store.readOnly && (
                <DeleteConfirmationDialog
                    open={deleteConfirmOpen}
                    onOpenChange={setDeleteConfirmOpen}
                    itemName={prescriptionToDelete?.medicineName}
                    onConfirm={handleConfirmDelete}
                />
            )}
        </>
    );
}
//#endregion
