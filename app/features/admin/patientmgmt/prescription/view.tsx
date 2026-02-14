import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { Button } from "@/ui/components/button";
import { Observer } from "mobx-react-lite";
import { useMemo } from "react";
import { PrescriptionDataContext, PrescriptionDataStore, usePrescriptionDataStore } from "./data-provider";
import { PrescriptionUpsertModel } from "./upsert-model";

//#region Main Component
export function PrescriptionView({ store }: { store: PrescriptionDataStore }) {
    return (
        <PrescriptionDataContext.Provider value={store}>
            <PrescriptionContent />
            <Observer>
                {() => {
                    if (!store.isUpsertModalOpen) {
                        return null;
                    }
                    return (
                        <PrescriptionUpsertModel
                            store={store}
                            onClose={() => store.closeUpsertModal()}
                        />
                    );
                }}
            </Observer>
        </PrescriptionDataContext.Provider>
    );
}
//#endregion

//#region Content
function PrescriptionContent() {
    const store = usePrescriptionDataStore();

    const columns: ColumnDef<any>[] = useMemo(() => [
        {
            id: "medName",
            headerRenderFn: () => "Medicine Name",
            cellRenderFn: (p) => p.medName || "-",
            width: { kind: "fixed", value: 200 },
        },
        {
            id: "dose",
            headerRenderFn: () => "Dose",
            cellRenderFn: (p) => p.dose || "-",
            width: { kind: "fixed", value: 120 },
        },
        {
            id: "frequency",
            headerRenderFn: () => "Frequency",
            cellRenderFn: (p) => p.frequency || "-",
            width: { kind: "fixed", value: 120 },
        },
        {
            id: "duration",
            headerRenderFn: () => "Duration",
            cellRenderFn: (p) => p.duration || "-",
            width: { kind: "fixed", value: 120 },
        },
        {
            id: "instructions",
            headerRenderFn: () => "Instructions",
            cellRenderFn: (p) => p.instructions || "-",
            width: { kind: "auto", whitespace: "nowrap", max: 250 },
        },
        {
            id: "actions",
            headerRenderFn: () => "Actions",
            cellRenderFn: (p) => (
                <div className="flex gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => store.startEditingPrescription(p)}
                    >
                        Edit
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => store.deletePrescription(p)}
                    >
                        Delete
                    </Button>
                </div>
            ),
            width: { kind: "fixed", value: 150 },
        },
    ], []);

    return (
        <Observer>
            {() => (
                <DataTable
                    columns={columns}
                    isInit={() => store.loadState.isInit}
                    isLoading={() => store.loadState.isLoading}
                    isError={() => store.loadState.isError}
                    isLoaded={() => store.loadState.isLoaded}
                    getError={() => store.loadState.error}
                    getData={() => store.editableList}
                    emptyRenderFn={() => (
                        <div className="text-center py-8 text-gray-500">
                            No prescriptions found
                        </div>
                    )}
                    loadingRenderFn={() => (
                        <div className="text-center py-8 text-gray-500">
                            Loading prescriptions...
                        </div>
                    )}
                    errorRenderFn={(error) => (
                        <div className="text-center py-8 text-red-500">
                            Failed to load prescriptions: {error.message}
                        </div>
                    )}
                />
            )}
        </Observer>
    );
}
//#endregion
