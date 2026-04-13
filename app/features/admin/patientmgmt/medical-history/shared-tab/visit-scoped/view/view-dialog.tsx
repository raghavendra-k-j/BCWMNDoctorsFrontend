import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import { DataTableEmpty, DataTableError, DataTableLoader } from "@/features/shared/components/datatable/components";
import { DataTable } from "@/features/shared/components/datatable/data-table";
import type { ColumnDef } from "@/features/shared/components/datatable/models";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { baseNamespace, medHistoryNamespace } from "@/i18n/namespaces";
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
import type { ColumnConfig } from "../../column-config";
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
    columnConfig: ColumnConfig;
    title: string;
}
//#endregion

//#region Root Component
export function VisitMedHistoryViewDialog({
    visit,
    isOpen,
    onClose,
    dataProvider,
    columnConfig,
    title,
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
            <DialogInner visit={visit} isOpen={isOpen} onClose={onClose} columnConfig={columnConfig} title={title} />
        </VisitMedHistoryViewDialogStoreContext.Provider>
    );
}
//#endregion

//#region Dialog Inner Component
function DialogInner({
    visit,
    isOpen,
    onClose,
    columnConfig,
    title,
}: {
    visit: VisitCategoryMedHistorySummary;
    isOpen: boolean;
    onClose: () => void;
    columnConfig: ColumnConfig;
    title: string;
}) {
    const { t } = useTranslation([medHistoryNamespace, baseNamespace]);

    return (
        <ActionDialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
            <ActionDialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
                <ActionDialogHeader>
                    <ActionDialogTitle className="flex items-center gap-3">
                        <span>{title}</span>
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
                    <MedHistoryTable columnConfig={columnConfig} title={title} />
                </ActionDialogBody>
            </ActionDialogContent>
        </ActionDialog>
    );
}
//#endregion

//#region Medical History Table
function MedHistoryTable({ columnConfig, title }: { columnConfig: ColumnConfig; title: string }) {
    const store = useVisitMedHistoryViewDialogStore();
    const { t } = useTranslation([medHistoryNamespace, baseNamespace]);
    const emptyStateMessage = t("visitScoped.emptyState.currentVisit", {
        ns: medHistoryNamespace,
        label: title.toLowerCase(),
    });

    const columns = useMemo((): ColumnDef<ListTableData>[] => {
        const cols: ColumnDef<ListTableData>[] = [
            {
                id: "name",
                headerRenderFn: () => columnConfig.nameColumnLabel,
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.name || "—"}
                        label={columnConfig.nameColumnLabel}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 200 },
            }
        ];

        // This effectively handles "Status" or selected options value which store evaluates to "value"
        if (columnConfig.optionsLabel) {
            cols.push({
                id: "value",
                headerRenderFn: () => columnConfig.optionsLabel!,
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.value || "—"}
                        label={columnConfig.optionsLabel!}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 200 },
            });
        }

        if (columnConfig.showSinceColumn) {
            const sinceLabel = columnConfig.sinceLabel ?? t("viewDialog.columns.since", { ns: medHistoryNamespace });
            cols.push({
                id: "since",
                headerRenderFn: () => sinceLabel,
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.since || "—"}
                        label={sinceLabel}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 100 },
            });
        }

        if (columnConfig.showNotesColumn) {
            cols.push({
                id: "notes",
                headerRenderFn: () => t("viewDialog.columns.notes", { ns: medHistoryNamespace }),
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.notes || "—"}
                        label={t("viewDialog.columns.notes", { ns: medHistoryNamespace })}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 200 },
            });
        }

        if (columnConfig.showRiskColumn) {
            cols.push({
                id: "isRisk",
                headerRenderFn: () => t("viewDialog.columns.risk", { ns: medHistoryNamespace }),
                cellRenderFn: (row) => {
                    if (row.isRisk) {
                        return (
                            <Badge variant="destructive">
                                {t("viewDialog.riskBadge", { ns: medHistoryNamespace })}
                            </Badge>
                        );
                    }
                    return <span className="text-muted">—</span>;
                },
                width: { kind: "auto", whitespace: "nowrap", max: 80 },
            });
        }

        if (columnConfig.showPlanOfManagementColumn) {
            cols.push({
                id: "planOfManagement",
                headerRenderFn: () => t("viewDialog.columns.planOfManagement", { ns: medHistoryNamespace }),
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.planOfManagement || "—"}
                        label={t("viewDialog.columns.planOfManagement", { ns: medHistoryNamespace })}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 200 },
            });
        }

        return cols;
    }, [t, columnConfig]);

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
                        <div className="flex min-h-[16rem] w-full items-center justify-center">
                            <DataTableEmpty messsage={emptyStateMessage} hideIcon />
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
