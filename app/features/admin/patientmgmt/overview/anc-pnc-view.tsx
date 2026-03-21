import { useEffect } from "react";
import { observer } from "mobx-react-lite";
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
import { usePatientOverviewStore } from "./store";

export const AncPncVisitRisksOverview = observer(() => {
    const overviewStore = usePatientOverviewStore();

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

    const visitHistory = overviewStore.overviewData?.visitHistory || [];
    const filteredVisits = visitHistory
        .filter((record) => record.risks && record.risks.trim() !== "")
        .slice()
        .reverse();

    // 🚫 If no risks present in any visit, hide entire card
    if (filteredVisits.length === 0) {
        return <div className="p-4 text-center text-sm text-slate-500">No visit risks found.</div>;
    }

    return (
        <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                <Table className="w-full">
                    <TableHeader className="bg-transparent">
                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                            <TableHead className="w-[100px] text-secondary text-xs  font-bold uppercase">
                                Visit #
                            </TableHead>
                            <TableHead className="w-[100px] text-secondary text-xs  font-bold uppercase">
                                Visit Date
                            </TableHead>
                            <TableHead className="w-[120px] text-secondary text-xs  font-bold uppercase">
                                Visit Type
                            </TableHead>
                            <TableHead className="w-[150px] text-secondary text-xs  font-bold uppercase">
                                Status
                            </TableHead>
                            <TableHead className="min-w-[200px]text-secondary text-xs  font-bold uppercase">
                                Risks
                            </TableHead>
                            <TableHead className="min-w-[250px] text-secondary text-xs  font-bold uppercase">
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
