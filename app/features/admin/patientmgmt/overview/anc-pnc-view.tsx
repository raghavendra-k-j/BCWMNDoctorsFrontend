import { observer } from "mobx-react-lite";
import { useMemo, useState } from "react";
import {
    DetailPanelCard,
    DetailPanelContent,
} from "@/features/shared/components/card/detail-panel-card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/ui/components/table";
import { Skeleton } from "@/ui/components/skeleton";
import { formatDate } from "@/core/utils/date-fmt";
import type { SortDirection } from "@/domain/common/models/sort-criteria";
import { AscDescSort, AscDescSortValue } from "@/features/shared/components/datatable";
import { usePatientOverviewStore } from "./store";

type AncPncSortField = "visitId" | "visitDate" | "visitType";

function toAscDescValue(dir: SortDirection | null): AscDescSortValue {
    if (dir === "ASC") return AscDescSortValue.ASC;
    if (dir === "DESC") return AscDescSortValue.DESC;
    return AscDescSortValue.NONE;
}

function fromAscDescValue(value: AscDescSortValue): SortDirection | null {
    if (value === AscDescSortValue.ASC) return "ASC";
    if (value === AscDescSortValue.DESC) return "DESC";
    return null;
}

type VisitRow = {
    visitId: number;
    visitDate: string;
    visitType: string;
    visitCategory: string | null;
    patientStatus?: string | null;
    risks: string | null;
    planOfManagement?: string | null;
};

export const AncPncVisitRisksOverview = observer(() => {
    const overviewStore = usePatientOverviewStore();

    const [sortField, setSortField] = useState<AncPncSortField | null>(null);
    const [sortDirection, setSortDirection] = useState<SortDirection | null>(null);

    const handleSortChange = (field: AncPncSortField, dir: SortDirection | null) => {
        if (dir === null) {
            setSortField(null);
            setSortDirection(null);
        } else {
            setSortField(field);
            setSortDirection(dir);
        }
    };

    const visitHistory = overviewStore.overviewData?.visitHistory || [];

    const filteredVisits = useMemo<VisitRow[]>(() => {
        const base = visitHistory
            .filter((record) => record.risks && record.risks.trim() !== "")
            .slice();

        if (!sortField || !sortDirection) {
            // Default: reverse chronological (preserves prior default behaviour)
            return base.reverse();
        }

        const mult = sortDirection === "ASC" ? 1 : -1;
        return base.sort((a, b) => {
            switch (sortField) {
                case "visitId":
                    return mult * ((a.visitId ?? 0) - (b.visitId ?? 0));
                case "visitDate": {
                    const aTime = a.visitDate ? new Date(a.visitDate).getTime() : 0;
                    const bTime = b.visitDate ? new Date(b.visitDate).getTime() : 0;
                    return mult * (aTime - bTime);
                }
                case "visitType": {
                    const aVal = (a.visitType || a.visitCategory || "").toLowerCase();
                    const bVal = (b.visitType || b.visitCategory || "").toLowerCase();
                    return mult * aVal.localeCompare(bVal);
                }
                default:
                    return 0;
            }
        });
    }, [visitHistory, sortField, sortDirection]);

    if (overviewStore.isLoading) {
        return (
            <div className="p-4 space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
            </div>
        );
    }

    if (overviewStore.error) {
        return (
            <div className="p-4 text-center text-danger text-sm">
                Failed to load visit records.
            </div>
        );
    }


    // If no risks present in any visit, hide entire card
    if (filteredVisits.length === 0) {
        return <div className="p-4 text-center text-sm text-slate-500">No visit risks found.</div>;
    }

    const getSortDir = (field: AncPncSortField): SortDirection | null =>
        sortField === field ? sortDirection : null;

    return (
        <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                <Table className="w-full">
                    <TableHeader className="bg-transparent">
                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                            <TableHead className="w-[100px] table-header">
                                <div className="flex items-center gap-1">
                                    <span>Visit #</span>
                                    <AscDescSort
                                        value={toAscDescValue(getSortDir("visitId"))}
                                        onChange={(v) => handleSortChange("visitId", fromAscDescValue(v))}
                                    />
                                </div>
                            </TableHead>
                            <TableHead className="w-[100px] table-header">
                                <div className="flex items-center gap-1">
                                    <span>Visit Date</span>
                                    <AscDescSort
                                        value={toAscDescValue(getSortDir("visitDate"))}
                                        onChange={(v) => handleSortChange("visitDate", fromAscDescValue(v))}
                                    />
                                </div>
                            </TableHead>
                            <TableHead className="w-[120px] table-header">
                                <div className="flex items-center gap-1">
                                    <span>Visit Type</span>
                                    <AscDescSort
                                        value={toAscDescValue(getSortDir("visitType"))}
                                        onChange={(v) => handleSortChange("visitType", fromAscDescValue(v))}
                                    />
                                </div>
                            </TableHead>
                            <TableHead className="w-[150px] table-header">
                                Status
                            </TableHead>
                            <TableHead className="min-w-[200px] table-header">
                                Risks
                            </TableHead>
                            <TableHead className="min-w-[250px] table-header">
                                Plan of Management
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {filteredVisits.map((record, index) => (
                            <TableRow key={record.visitId ?? index}>
                                <TableCell className="align-top font-semibold truncate">
                                    {record.visitId
                                        ? record.visitId
                                        : "-"}
                                </TableCell>
                                <TableCell className="align-top truncate">
                                    {record.visitDate
                                        ? formatDate(new Date(record.visitDate))
                                        : "-"}
                                </TableCell>

                                <TableCell className="align-top">
                                    <span className="capitalize">
                                        {record.visitType || record.visitCategory || "-"}
                                    </span>
                                </TableCell>

                                <TableCell className="align-top text-secondary">
                                    {record.patientStatus || "-"}
                                </TableCell>

                                <TableCell className="align-top">
                                    <div className="   leading-relaxed whitespace-pre-wrap">
                                        {record.risks}
                                    </div>
                                </TableCell>

                                <TableCell className="align-top  whitespace-normal break-words">
                                    {record.planOfManagement || "-"}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </DetailPanelContent>
        </DetailPanelCard>
    );
});
