import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import { logger } from "@/core/utils/logger";
import type { VisitCategoryMedHistorySummary } from "@/domain/medical-history/models/patient-med-history";
import type { ColumnDef } from "@/features/shared/components/datatable";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { OverflowCell } from "@/features/shared/components/table-cells/overflow-cell";
import { medHistoryNamespace } from "@/i18n/namespaces";
import { Button } from "@/ui/components/button";
import { AlertTriangle, Eye } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { MedicalHistoryDataProvider } from "../../../models";
import type { ColumnConfig } from "../../column-config";
import { VisitMedHistoryViewDialog } from "../view/view-dialog";
import {
    useVisitScopedListStore,
    VisitScopedListStore,
    VisitScopedListStoreContext,
} from "./store";

//#region Props
export interface VisitScopedListViewProps {
    dataProvider: MedicalHistoryDataProvider;
    columnConfig: ColumnConfig;
    title: string;
}
//#endregion

//#region Root
export function VisitScopedListView({ dataProvider, columnConfig, title }: VisitScopedListViewProps) {
    const store = useMemo(() => new VisitScopedListStore(), [dataProvider]);

    useEffect(() => {
        store.setDataProvider(dataProvider);
        store.mount();
        return () => store.unmount();
    }, [store, dataProvider]);

    return (
        <VisitScopedListStoreContext.Provider value={store}>
            <ViewInner columnConfig={columnConfig} title={title} />
        </VisitScopedListStoreContext.Provider>
    );
}
//#endregion

//#region Inner View
function ViewInner({ columnConfig, title }: { columnConfig: ColumnConfig, title: string }) {
    const store = useVisitScopedListStore();
    const { t } = useTranslation(medHistoryNamespace);
    const emptyStateMessage = t("visitScoped.emptyState.previousVisits", {
        ns: medHistoryNamespace,
        label: title.toLowerCase(),
    });
    const columns = useMemo((): ColumnDef<VisitCategoryMedHistorySummary>[] => {
        const cols: ColumnDef<VisitCategoryMedHistorySummary>[] = [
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
                id: "medicalHistory",
                headerRenderFn: () => columnConfig.visitScopedMedHistoryNamesLabel ?? "Medical History",
                cellRenderFn: (row) => (
                    <OverflowCell
                        text={row.medHistoryNames?.join(", ") ?? "—"}
                        label={columnConfig.visitScopedMedHistoryNamesLabel ?? "Medical History"}
                    />
                ),
                width: { kind: "auto", whitespace: "nowrap", max: 400 },
            }
        ];

        if (columnConfig.visitScopedShowRisksCountColumn !== false) {
            cols.push({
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
            });
        }

        cols.push({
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
        });

        return cols;
    }, [store, columnConfig]);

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
                        <DataTableEmpty messsage={emptyStateMessage} hideIcon />
                    </div>
                )}
            />

            <Observer>
                {() => {
                    if (!store.selectedVisit) {
                        logger.debug("No visit selected, not rendering view dialog");
                        return null;
                    }
                    else {
                        const visitMedHistoryLoader = store.dataProvider?.loadVisitMedHistoryDetails;
                        if (!visitMedHistoryLoader) return null;
                        return (
                            <VisitMedHistoryViewDialog
                                visit={store.selectedVisit}
                                isOpen={store.isViewDialogOpen}
                                onClose={() => store.closeViewDialog()}
                                dataProvider={visitMedHistoryLoader}
                                columnConfig={columnConfig}
                                title={title}
                            />
                        );
                    }
                }}
            </Observer>
        </div>
    );
}
//#endregion
