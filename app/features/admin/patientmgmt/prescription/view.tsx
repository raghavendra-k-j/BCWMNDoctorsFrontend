import { toAppError } from "@/core/error/app-error-factory";
import { DataTableEmpty, DataTableError, DataTableLoader } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Edit, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { PrescriptionEditable } from "./models";
import { PrescriptionDataContext, PrescriptionDataStore, usePrescriptionDataStore } from "./store";
import { PrescriptionUpsertModel } from "./upsert-view";
import { fmtPrescriptionDuration } from "./utils";

/**
 * Coordinates the full prescription data grid and its isolated editing sub-views.
 * Mounts the central store context required by descendant read and modification operations.
 */
export function PrescriptionView({ store, emptyMessage }: { store: PrescriptionDataStore, emptyMessage?: string }) {
    useEffect(() => {
        if (!store.loadState.isLoaded) {
            store.loadData();
        }
    }, [store]);

    return (
        <PrescriptionDataContext.Provider value={store}>
            <PrescriptionContent emptyMessage={emptyMessage} />
            {/* Edit Modal */}
            <Observer>
                {() => {
                    if (!store.isUpsertModalOpen) {
                        return null;
                    }
                    return (
                        <PrescriptionUpsertModel
                            existingPrescription={store.editingPrescription}
                            onClose={() => store.closeUpsertModal()}
                            onSave={(data: PrescriptionEditable, isEdit: boolean) => store.upsertPrescription(data, isEdit)}
                        />
                    );
                }}
            </Observer>
        </PrescriptionDataContext.Provider>
    );
}
//#endregion

/**
 * Constructs the declarative column schema and data rendering logic for the primary table.
 * Translates localized string keys and raw duration metrics into patient-facing UI readouts.
 */
function PrescriptionContent({ emptyMessage }: { emptyMessage?: string }) {
    const store = usePrescriptionDataStore();
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);
    const columns: ColumnDef<PrescriptionEditable>[] = useMemo(() => [
        {
            id: "medicineName",
            headerRenderFn: () => t("dataListLabels.medicineName", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => p.medicineName,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "dose",
            headerRenderFn: () => t("dataListLabels.dose", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => p.dose,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "whenToTake",
            headerRenderFn: () => t("dataListLabels.whenToTake", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => p.intakeTime,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "frequency",
            headerRenderFn: () => t("dataListLabels.frequency", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => p.frequency,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "duration",
            headerRenderFn: () => t("dataListLabels.duration", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => fmtPrescriptionDuration(p.duration, p.durationUnit),
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "instructions",
            headerRenderFn: () => t("dataListLabels.instructions", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (p) => p.instructions,
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "actions",
            headerRenderFn: () => "",
            cellRenderFn: (p) => {
                const actions = [
                    {
                        label: t("actions.edit", { ns: baseNamespace }),
                        icon: Edit,
                        onClick: () => store.setEditModalOpen(p),
                    },
                    {
                        label: t("actions.delete", { ns: baseNamespace }),
                        icon: Trash2,
                        onClick: () => store.deletePrescription(p),
                        variant: "destructive" as const,
                    },
                ];
                return <ActionCell actions={actions} />;
            },
            width: { kind: "fixed", value: 80 },
            sticky: "right",
        },
    ], []);

    return (
        <Observer>
            {() => {
                return (
                    <DataTable
                        columns={columns}
                        isInit={() => store.loadState.isInit}
                        isLoading={() => store.loadState.isLoading}
                        isError={() => store.loadState.isError}
                        isLoaded={() => store.loadState.isLoaded}
                        getError={() => store.loadState.error}
                        getData={() => store.editableList}
                        emptyRenderFn={() => <DataTableEmpty description={emptyMessage || "No data found"} />}
                        loadingRenderFn={() => <DataTableLoader />}
                        errorRenderFn={(error) => {
                            const appError = toAppError(error);
                            return (
                                <DataTableError
                                    message={appError.message}
                                    description={appError.description}
                                    retryOptions={{
                                        label: t("actions.retry", { ns: baseNamespace }),
                                        onRetry: () => store.loadData(),
                                    }} />
                            );
                        }} />
                );
            }}
        </Observer>
    );
}
//#endregion