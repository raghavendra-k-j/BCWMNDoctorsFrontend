import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { Button } from "@/ui/components/button";
import { AlertTriangle, Eye } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import type { MedicalHistoryDataProvider } from "../../../models";
import { VisitMedHistoryViewDialog } from "../view/view-dialog";
import {
    useVisitScopedListStore,
    VisitScopedListStore,
    VisitScopedListStoreContext,
} from "./store";

//#region Props
export interface VisitScopedListViewProps {
    dataProvider: MedicalHistoryDataProvider;
}
//#endregion

//#region Root
export function VisitScopedListView({ dataProvider }: VisitScopedListViewProps) {
    const store = useMemo(() => new VisitScopedListStore(), [dataProvider]);

    useEffect(() => {
        store.setDataProvider(dataProvider);
        store.mount();
        return () => store.unmount();
    }, [store, dataProvider]);

    return (
        <VisitScopedListStoreContext.Provider value={store}>
            <ViewInner />
        </VisitScopedListStoreContext.Provider>
    );
}
//#endregion

//#region Inner View
function ViewInner() {
    const store = useVisitScopedListStore();
    const columns = useMemo((): ColumnDef<VisitCategoryMedHistorySummary>[] => [
        {
            id: "visitDate",
            headerRenderFn: () => "Visit Date",
            cellRenderFn: (row) => (
                <span className="text-default font-medium">{formatDate(new Date(row.visitDate))}</span>
            ),
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "medicalHistory",
            headerRenderFn: () => "Medical History",
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.medHistoryNames?.join(", ") ?? "—"}
                    label="Medical History"
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 400 },
        },
        {
            id: "risksCount",
            headerRenderFn: () => "Risks Count",
            cellRenderFn: (row) => {
                if (row.risksCount > 0) {
                    return (
                        <span className="inline-flex items-center gap-1 font-medium text-red-600">
                            <AlertTriangle className="w-4 h-4" />
                            {row.risksCount}
                        </span>
                    );
                }
                return <span className="text-default">—</span>;
            },
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "actions",
            headerRenderFn: () => "",
            cellRenderFn: (row) => (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                        e.stopPropagation();
                        store.openViewDialog(row);
                    }}
                >
                    <Eye className="size-4" />
                    View
                </Button>
            ),
            width: { kind: "fixed", value: 80 },
            sticky: "right",
        },
    ], [store]);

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
                        description="No medical history found for previous visits."
                    />
                )}
            />

            <Observer>
                {() => {
                    const visitMedHistoryLoader = store.dataProvider?.loadVisitMedHistoryDetails;
                    if (!visitMedHistoryLoader) return null;
                    return (
                        <VisitMedHistoryViewDialog
                            visit={store.selectedVisit}
                            isOpen={store.isViewDialogOpen}
                            onClose={() => store.closeViewDialog()}
                            dataProvider={visitMedHistoryLoader}
                        />
                    );
                }}
            </Observer>
        </div>
    );
}
//#endregion
