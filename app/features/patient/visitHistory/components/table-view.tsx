import React from "react";
import { Observer } from "mobx-react-lite";
import { Eye } from "lucide-react";
import { PatientConsultationStore } from "../store";
import type { ConsultationRecord } from "../model";
import { formatDate } from "@/core/utils/date-fmt";
import { toAppError } from "@/core/error/app-error-factory";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/data-table-state-views";
import { Button } from "@/ui/components/button";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";

export function ConsultationTableContent({
    store,
    handleRetry,
    handleViewMore,
    handleViewDetail,
    t
}: {
    store: PatientConsultationStore;
    handleRetry: () => void;
    handleViewMore: (data: {
        title: string;
        content: string;
        visitNumber: string;
    }) => void;
    handleViewDetail: (visitId: number) => void;
    t: any;
}) {
    const truncateText = (text: string, maxLength: number = 18) => {
        if (!text) return "";
        const trimmed = text.trim();
        if (trimmed.length <= maxLength) return trimmed;
        return { text: trimmed.substring(0, maxLength), isTruncated: true };
    };

    const renderTruncatedCell = (
        value: string,
        columnTitle: string,
        visitNumber: string,
        maxLength: number = 18,
        emptyText: string = "-"
    ) => {
        const truncated = truncateText(value, maxLength);

        if (typeof truncated === "string") {
            return truncated || emptyText;
        }

        return (
            <span>
                {truncated.text}
                <span
                    className="cursor-pointer text-blue-600 hover:text-blue-800 ml-1 text-sm font-medium"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleViewMore({
                            title: columnTitle,
                            content: value || emptyText,
                            visitNumber
                        });
                    }}
                >
                    ...
                </span>
            </span>
        );
    };

    const columns: ColumnDef<ConsultationRecord>[] = [
        {
            id: "visitId",
            headerRenderFn: () => t("visitNumber"),
            cellRenderFn: (row: ConsultationRecord) =>
                renderTruncatedCell(
                    `${row.visitId}`,
                    t("visitNumber"),
                    row.visitId.toString(),
                    18
                )
        },
        {
            id: "visitDate",
            width: { kind: "flex", min: 160 },
            headerRenderFn: () => t("visitDate"),
            cellRenderFn: (row: ConsultationRecord) => {
                const dateStr = formatDate(new Date(row.visitDate));
                return renderTruncatedCell(
                    dateStr,
                    t("visitDate"),
                    row.visitId.toString(),
                    18
                );
            }
        },
        {
            id: "visitCategory",
            headerRenderFn: () => t("category"),
            cellRenderFn: (row: ConsultationRecord) =>
                renderTruncatedCell(
                    row.visitCategory || "",
                    t("category"),
                    row.visitId.toString(),
                    18
                )
        },
        {
            id: "risks",
            headerRenderFn: () => t("risks"),
            cellRenderFn: (row: ConsultationRecord) =>
                renderTruncatedCell(
                    row.risks || "",
                    t("risks"),
                    row.visitId.toString(),
                    18
                )
        },
        {
            id: "complaints",
            headerRenderFn: () => t("chiefComplaints"),
            cellRenderFn: (row: ConsultationRecord) =>
                renderTruncatedCell(
                    row.complaints || "",
                    t("chiefComplaints"),
                    row.visitId.toString(),
                    18
                )
        },
        {
            id: "diagnosis",
            headerRenderFn: () => t("diagnosis"),
            cellRenderFn: (row: ConsultationRecord) =>
                renderTruncatedCell(
                    row.diagnosis || "",
                    t("diagnosis"),
                    row.visitId.toString(),
                    18
                )
        },
        {
            id: "followUpDate",
            width: { kind: "flex", min: 160 },
            headerRenderFn: () => t("followUpDate"),
            cellRenderFn: (row: ConsultationRecord) => {
                if (!row.followUpDate) return "-";
                const dateStr = formatDate(new Date(row.followUpDate));
                return renderTruncatedCell(
                    dateStr,
                    t("followUpDate"),
                    row.visitId.toString(),
                    18
                );
            }
        },
        {
            id: "actions",
            headerRenderFn: () => t("actions"),
            cellRenderFn: (row: ConsultationRecord) => {
                return (
                    <ActionCell
                        actions={[
                            {
                                label: t("viewDetails"),
                                icon: Eye,
                                onClick: () => {
                                    handleViewDetail(row.visitId);
                                }
                            }
                        ]}
                    />
                );
            }
        }
    ];

    return (
        <AdminDataTableContainer>
            {/* Desktop View */}
            <div className="hidden sm:flex flex-col min-h-0 flex-1">
                <Observer>
                    {() => (
                        <DataTable
                            columns={columns}
                            isInit={() => false}
                            isLoading={() => store.loadState.isLoading}
                            isError={() => store.loadState.isError}
                            isLoaded={() => store.loadState.isLoaded}
                            getError={() => store.loadState.error ?? new Error(t("unknownError"))}
                            getData={() => store.consultations}
                            errorRenderFn={(error) => {
                                const appError = toAppError(error);
                                return (
                                    <DataTableError
                                        message={appError.message}
                                        description={appError.description}
                                        retryOptions={{ onRetry: handleRetry }}
                                    />
                                );
                            }}
                            emptyRenderFn={() => (
                                <DataTableEmpty description={t("noRecords")} />
                            )}
                        />
                    )}
                </Observer>
            </div>

            {/* Mobile View */}
            <div className="block sm:hidden flex-1 overflow-hidden">
                <Observer>
                    {() => (
                        <div className="h-full flex flex-col">
                            <div className="overflow-y-auto flex-1 p-2">
                                {store.loadState.isLoading ? (
                                    <div className="flex justify-center items-center h-32">
                                        <p className="text-slate-500">{t("loading")}</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 gap-4">
                                        {store.consultations.map((record) => (
                                            <div
                                                key={record.visitId}
                                                className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
                                            >
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-semibold text-lg">{t("visit")} #{record.visitId}</h3>
                                                    <span className="text-sm text-gray-500">{formatDate(new Date(record.visitDate))}</span>
                                                </div>

                                                <p className="text-gray-600 text-sm">
                                                    <span className="font-medium">{t("category")}:</span> {record.visitCategory || "-"}
                                                </p>

                                                <p className="text-gray-600 text-sm">
                                                    <span className="font-medium">{t("seenBy")}:</span> {record.doctorName || "-"}
                                                </p>

                                                {record.complaints && (
                                                    <p className="text-gray-600 text-sm line-clamp-2">
                                                        <span className="font-medium">{t("chiefComplaints")}:</span> {record.complaints}
                                                    </p>
                                                )}

                                                {record.diagnosis && (
                                                    <p className="text-gray-600 text-sm line-clamp-2">
                                                        <span className="font-medium">{t("diagnosis")}:</span> {record.diagnosis}
                                                    </p>
                                                )}

                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="mt-2 w-full"
                                                    onClick={() => handleViewDetail(record.visitId)}
                                                >
                                                    <Eye className="w-4 h-4 mr-2" />
                                                    {t("viewDetails")}
                                                </Button>
                                            </div>
                                        ))}

                                        {store.consultations.length === 0 && (
                                            <DataTableEmpty description={t("noRecords")} />
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </Observer>
            </div>

            <Observer>
                {() => store.loadState.isLoaded ? (
                    <>
                        <div className="hidden sm:block">
                            <DataTableFooter
                                currentPage={store.currentPage}
                                pageSize={store.pageSize}
                                totalItems={store.totalItems}
                                onPageChange={(page) => store.changePage(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        </div>
                        <div className="block sm:hidden">
                            <DataTableFooterMobile
                                currentPage={store.currentPage}
                                pageSize={store.pageSize}
                                totalItems={store.totalItems}
                                onPageChange={(page) => store.changePage(page)}
                                onPageSizeChange={(size) => store.changePageSize(size)}
                            />
                        </div>
                    </>
                ) : null}
            </Observer>
        </AdminDataTableContainer>
    );
}
