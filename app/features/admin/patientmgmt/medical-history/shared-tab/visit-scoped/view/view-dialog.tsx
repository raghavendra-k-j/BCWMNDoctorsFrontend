import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import { DataTableEmpty, DataTableError, DataTableLoader } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { baseNamespace, medicalHistoryNamespace } from "@/i18n/namespaces";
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
import type { VisitMedHistoryDetailsLoader } from "../../../models";
import {
    VisitMedHistoryViewDialogStore,
    VisitMedHistoryViewDialogStoreContext,
    useVisitMedHistoryViewDialogStore,
    type ListTableData
} from "./store";

//#region Props
export interface VisitMedHistoryViewDialogProps {
    visit: VisitCategoryMedHistorySummary | null;
    isOpen: boolean;
    onClose: () => void;
    dataProvider: VisitMedHistoryDetailsLoader;
}
//#endregion

//#region Root Component
export function VisitMedHistoryViewDialog({
    visit,
    isOpen,
    onClose,
    dataProvider,
}: VisitMedHistoryViewDialogProps) {
    const store = useMemo(() => new VisitMedHistoryViewDialogStore(), []);

    useEffect(() => {
        store.setDataProvider(dataProvider);
        store.setVisit(visit);
        if (isOpen && visit) {
            store.mount();
        }
        return () => {
            if (!isOpen) {
                store.unmount();
            }
        };
    }, [store, visit, isOpen, dataProvider]);

    if (!visit) return null;

    return (
        <VisitMedHistoryViewDialogStoreContext.Provider value={store}>
            <DialogInner visit={visit} isOpen={isOpen} onClose={onClose} />
        </VisitMedHistoryViewDialogStoreContext.Provider>
    );
}
//#endregion

//#region Dialog Inner Component
function DialogInner({
    visit,
    isOpen,
    onClose,
}: {
    visit: VisitCategoryMedHistorySummary;
    isOpen: boolean;
    onClose: () => void;
}) {
    const { t } = useTranslation([medicalHistoryNamespace, baseNamespace]);

    return (
        <ActionDialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <ActionDialogContent className="max-w-4xl">
                <ActionDialogHeader>
                    <ActionDialogTitle>
                        {t("viewDialog.title", {
                            ns: medicalHistoryNamespace,
                            date: formatDate(visit.visitDate),
                            visitNo: visit.visitNo
                        })}
                    </ActionDialogTitle>
                    <ActionDialogCloseButton onClose={onClose} />
                </ActionDialogHeader>
                <ActionDialogBody className="overflow-auto">
                    <MedHistoryTable />
                </ActionDialogBody>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//#endregion

//#region Medical History Table
function MedHistoryTable() {
    const store = useVisitMedHistoryViewDialogStore();
    const { t } = useTranslation([medicalHistoryNamespace, baseNamespace]);

    const columns = useMemo((): ColumnDef<ListTableData>[] => [
        {
            id: "name",
            headerRenderFn: () => t("viewDialog.columns.name", { ns: medicalHistoryNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.name || "—"}
                    label={t("viewDialog.columns.name", { ns: medicalHistoryNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 200 },
        },
        {
            id: "since",
            headerRenderFn: () => t("viewDialog.columns.since", { ns: medicalHistoryNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.since || "—"}
                    label={t("viewDialog.columns.since", { ns: medicalHistoryNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 100 },
        },
        {
            id: "notes",
            headerRenderFn: () => t("viewDialog.columns.notes", { ns: medicalHistoryNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.notes || "—"}
                    label={t("viewDialog.columns.notes", { ns: medicalHistoryNamespace })}
                />
            ),
            width: { kind: "auto", whitespace: "nowrap", max: 200 },
        },
        {
            id: "isRisk",
            headerRenderFn: () => t("viewDialog.columns.risk", { ns: medicalHistoryNamespace }),
            cellRenderFn: (row) => {
                if (row.isRisk) {
                    return (
                        <Badge variant="destructive">
                            {t("viewDialog.riskBadge", { ns: medicalHistoryNamespace })}
                        </Badge>
                    );
                }
                return <span className="text-muted">—</span>;
            },
            width: { kind: "auto", whitespace: "nowrap", max: 80 },
        },
        {
            id: "planOfManagement",
            headerRenderFn: () => t("viewDialog.columns.planOfManagement", { ns: medicalHistoryNamespace }),
            cellRenderFn: (row) => (
                <OverflowCell
                    text={row.planOfManagement || "—"}
                    label={t("viewDialog.columns.planOfManagement", { ns: medicalHistoryNamespace })}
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
                    getData={() => store.listData}
                    emptyRenderFn={() => (
                        <DataTableEmpty
                            description={t("viewDialog.emptyState", { ns: medicalHistoryNamespace })}
                        />
                    )}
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
                                }}
                            />
                        );
                    }}
                />
            )}
        </Observer>
    );
}
//#endregion