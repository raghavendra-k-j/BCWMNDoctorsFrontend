import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { VisitCurrentMedicationsSummary } from "@/domain/prescriptions/models/prescription";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { Pill } from "lucide-react";
import { useEffect, useMemo } from "react";
import {
    useVisitScopedCurrentMedicationsListStore,
    VisitScopedCurrentMedicationsListStore,
    VisitScopedCurrentMedicationsListStoreContext,
} from "./store";

//#region Props
export interface VisitScopedCurrentMedicationsListViewProps {
    dataProvider: Parameters<typeof VisitScopedCurrentMedicationsListStore.prototype.setDataProvider>[0];
}
//#endregion

//#region Root
export function VisitScopedCurrentMedicationsListView({ dataProvider }: VisitScopedCurrentMedicationsListViewProps) {
    const store = useMemo(() => new VisitScopedCurrentMedicationsListStore(), []);

    useEffect(() => {
        store.setDataProvider(dataProvider);
        store.mount();
        return () => store.unmount();
    }, [store, dataProvider]);

    return (
        <VisitScopedCurrentMedicationsListStoreContext.Provider value={store}>
            <ViewInner />
        </VisitScopedCurrentMedicationsListStoreContext.Provider>
    );
}
//#endregion

//#region Inner View
function ViewInner() {
    const store = useVisitScopedCurrentMedicationsListStore();
    const columns = useMemo((): ColumnDef<VisitCurrentMedicationsSummary>[] => [
        {
            id: "visitDate",
            headerRenderFn: () => "Visit Date",
            cellRenderFn: (row) => (
                <span className="text-default font-medium">{formatDate(new Date(row.visitDate))}</span>
            ),
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "visitNumber",
            headerRenderFn: () => "Visit Number",
            cellRenderFn: (row) => (
                <span className="text-default">{row.visitNo}</span>
            ),
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "medicationsCount",
            headerRenderFn: () => "Medications",
            cellRenderFn: (row) => {
                if (row.medicationsCount > 0) {
                    return (
                        <span className="inline-flex items-center gap-1 font-medium text-teal-600">
                            <Pill className="w-4 h-4" />
                            {row.medicationsCount}
                        </span>
                    );
                }
                return <span className="text-default">—</span>;
            },
            width: { kind: "auto", whitespace: "nowrap" },
        },
    ], []);

    return (
        <div className="w-full h-full flex flex-col overflow-hidden bg-surface">
            <DataTable
                columns={columns}
                isInit={() => store.dataState.isInit}
                isLoading={() => store.dataState.isLoading}
                isError={() => store.dataState.isError}
                isLoaded={() => store.dataState.isLoaded}
                getError={() => store.dataState.error}
                getData={() => store.listData}
                errorRenderFn={(error) => {
                    const appError = toAppError(error);
                    return (
                        <DataTableError
                            message={appError.message}
                            description={appError.description}
                            retryOptions={{ onRetry: () => store.loadData() }}
                        />
                    );
                }}
                emptyRenderFn={() => (
                    <DataTableEmpty
                        description="No current medications found for previous visits."
                    />
                )}
            />
        </div>
    );
}
//#endregion
