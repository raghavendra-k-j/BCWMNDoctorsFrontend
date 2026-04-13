import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { Eye } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
    useVisitScopedCurrentMedicationsListStore,
    VisitScopedCurrentMedicationsListStore,
    VisitScopedCurrentMedicationsListStoreContext,
} from "./store";
import { VisitMedicationsViewDialog } from "../view/view-dialog";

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
            <ViewInner dataProvider={dataProvider} />
        </VisitScopedCurrentMedicationsListStoreContext.Provider>
    );
}
//#endregion

//#region Inner View
function ViewInner({ dataProvider }: { dataProvider: VisitScopedCurrentMedicationsListViewProps["dataProvider"] }) {
    const store = useVisitScopedCurrentMedicationsListStore();
    const { t } = useTranslation(medicalPrescriptionNamespace);

    const columns = useMemo((): ColumnDef<PrescriptionSummary>[] => [
        {
            id: "visitDate",
            headerRenderFn: () => "Visit Date",
            cellRenderFn: (row) => (
                <span className="text-default font-medium">{formatDate(row.visitDate)}</span>
            ),
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "visitNo",
            headerRenderFn: () => "Visit Number",
            cellRenderFn: (row) => (
                <span className="text-default font-medium">{row.visitNo}</span>
            ),
            width: { kind: "auto", whitespace: "nowrap" },
        },
        {
            id: "medications",
            headerRenderFn: () => "Medications",
            cellRenderFn: (row) => {
                return (<OverflowCell
                    text={row.medicationNames.join(", ")}
                    label="Medications"
                />);
            },
            width: { kind: "auto", whitespace: "nowrap", max: 400 },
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

    const loadVisitPrescriptions = async (visitId: string) => {
        const result = await dataProvider.loadVisitPrescriptions(visitId);
        return result.getOrThrow();
    };

    return (
        <div className="w-full h-full flex flex-col overflow-hidden bg-surface">
            <DataTable
                onRowClick={(row) => store.openViewDialog(row)}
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
                        <div className="flex min-h-[18rem] w-full items-center justify-center">
                            <DataTableError
                                message={appError.message}
                                description={appError.description}
                                appError={appError}
                                retryOptions={{ onRetry: () => store.loadData() }}
                            />
                        </div>
                    );
                }}
                emptyRenderFn={() => (
                    <div className="flex min-h-[18rem] w-full items-center justify-center">
                        <DataTableEmpty messsage={t("messages.previousVisitsEmptyState", { ns: medicalPrescriptionNamespace })} hideIcon />
                    </div>
                )}
            />

            <Observer>
                {() => (
                    <VisitMedicationsViewDialog
                        visit={store.selectedVisit}
                        isOpen={store.isViewDialogOpen}
                        onClose={() => store.closeViewDialog()}
                        loadVisitPrescriptions={loadVisitPrescriptions}
                    />
                )}
            </Observer>
        </div>
    );
}
//#endregion
