import React, { useMemo } from "react";
import { Eye } from "lucide-react";
import type { ConsultationRecord } from "../model";
import { formatDate } from "@/core/utils/date-fmt";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import type { ColumnDef } from "@/features/shared/components/datatable";

interface UseConsultationColumnsProps {
    t: any;
    handleViewMore: (data: {
        title: string;
        content: string;
        visitNumber: string;
    }) => void;
    handleViewDetail: (visitId: number) => void;
}

const truncateText = (text: string, maxLength: number = 18) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
};

export const useConsultationColumns = ({
    t,
    handleViewMore,
    handleViewDetail
}: UseConsultationColumnsProps) => {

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

    return useMemo<ColumnDef<ConsultationRecord>[]>(() => [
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
    ], [t, handleViewMore, handleViewDetail]);
};
