import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { PrescriptionDetails } from "@/domain/prescriptions/models/prescription";
import type { PrescriptionSummary } from "@/domain/prescriptions/models/prescription-summary";
import { DataTableEmpty, DataTableError, DataTableLoader } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { baseNamespace, medicalPrescriptionNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import {
    ActionDialog,
    ActionDialogBody,
    ActionDialogCloseButton,
    ActionDialogContent,
    ActionDialogHeader,
    ActionDialogTitle,
} from "@/ui/components/dialog/action-dialog";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
    VisitMedicationsViewDialogStore,
    VisitMedicationsViewDialogStoreContext,
    useVisitMedicationsViewDialogStore,
} from "./store";

//#region Props
export interface VisitMedicationsViewDialogProps {
    visit: PrescriptionSummary | null;
    isOpen: boolean;
    onClose: () => void;
    loadVisitPrescriptions: (visitId: string) => Promise<PrescriptionDetails[]>;
}
//#endregion

//#region Root Component
export function VisitMedicationsViewDialog({
    visit,
    isOpen,
    onClose,
    loadVisitPrescriptions,
}: VisitMedicationsViewDialogProps) {
    const store = useMemo(() => new VisitMedicationsViewDialogStore(), []);

    useEffect(() => {
        store.setDataProvider({ loadVisitPrescriptions });
        store.setVisit(visit);
        if (isOpen && visit) {
            store.mount();
        }
        return () => {
            if (!isOpen) {
                store.unmount();
            }
        };
    }, [store, visit, isOpen, loadVisitPrescriptions]);

    if (!visit) return null;

    return (
        <VisitMedicationsViewDialogStoreContext.Provider value={store}>
            <DialogInner visit={visit} isOpen={isOpen} onClose={onClose} />
        </VisitMedicationsViewDialogStoreContext.Provider>
    );
}
//#endregion

//#region Dialog Inner Component
function DialogInner({
    visit,
    isOpen,
    onClose,
}: {
    visit: PrescriptionSummary;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);

    return (
        <ActionDialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <ActionDialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                <ActionDialogHeader>
                    <ActionDialogTitle className="flex items-center gap-3">
                        <span>{t("viewDialog.title", { ns: medicalPrescriptionNamespace })}</span>
                        <Badge variant="secondary" className="font-bold text-sm bg-indigo-50 text-indigo-700 border-indigo-200">
                            Visit Date: {formatDate(visit.visitDate)}
                        </Badge>
                        <Badge variant="secondary" className="font-bold text-sm bg-blue-50 text-blue-700 border-blue-200">
                            Visit Number: {visit.visitNo}
                        </Badge>
                    </ActionDialogTitle>
                    <ActionDialogCloseButton onClose={onClose} />
                </ActionDialogHeader>
                <ActionDialogBody className="overflow-hidden flex-1 flex flex-col">
                    <MedicationsTable />
                </ActionDialogBody>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//#endregion

//#region Medications Table
function MedicationsTable() {
    const store = useVisitMedicationsViewDialogStore();
    const { t } = useTranslation([medicalPrescriptionNamespace, baseNamespace]);

    const columns = useMemo((): ColumnDef<PrescriptionDetails>[] => [
        {
            id: "medicineName",
            headerRenderFn: () => t("dataListLabels.medicineName", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.medName}
                    label={t("dataListLabels.medicineName", { ns: medicalPrescriptionNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 200 },
        },
        {
            id: "dose",
            headerRenderFn: () => t("dataListLabels.dose", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.dose || "—"}
                    label={t("dataListLabels.dose", { ns: medicalPrescriptionNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 100 },
        },
        {
            id: "frequency",
            headerRenderFn: () => t("dataListLabels.frequency", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.frequency || "—"}
                    label={t("dataListLabels.frequency", { ns: medicalPrescriptionNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 120 },
        },
        {
            id: "duration",
            headerRenderFn: () => t("dataListLabels.duration", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.duration || "—"}
                    label={t("dataListLabels.duration", { ns: medicalPrescriptionNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 100 },
        },
        {
            id: "instructions",
            headerRenderFn: () => t("dataListLabels.instructions", { ns: medicalPrescriptionNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.instructions || "—"}
                    label={t("dataListLabels.instructions", { ns: medicalPrescriptionNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 200 },
        },
    ], [t]);

    return (
        <Observer>
            {() => (
                <DataTable
                    columns={columns}
                    isInit={() => store.dataState.isInit}
                    isLoading={() => store.dataState.isLoading}
                    isError={() => store.dataState.isError}
                    isLoaded={() => store.dataState.isLoaded}
                    getError={() => store.dataState.error}
                    getData={() => store.listData || []}
                    emptyRenderFn={() => (
                        <div className="flex min-h-[16rem] w-full items-center justify-center">
                            <DataTableEmpty messsage={t("viewDialog.emptyState", { ns: medicalPrescriptionNamespace })} hideIcon />
                        </div>
                    )}
                    loadingRenderFn={() => <DataTableLoader />}
                    errorRenderFn={(error) => {
                        const appError = toAppError(error);
                        return (
                            <div className="flex min-h-[16rem] w-full items-center justify-center">
                                <DataTableError
                                    message={appError.message}
                                    description={appError.description}
                                    appError={appError}
                                    retryOptions={{
                                        label: t("actions.retry", { ns: baseNamespace }),
                                        onRetry: () => store.loadData(),
                                    }}
                                />
                            </div>
                        );
                    }}
                />
            )}
        </Observer>
    );
}
//#endregion
