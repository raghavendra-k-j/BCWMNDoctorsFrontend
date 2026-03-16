import { useEffect } from "react";
import { Observer, useLocalObservable } from "mobx-react-lite";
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
import { usePatientDetailsStore } from "../details/context";
import { DataState } from "@/ui/utils/data-state";
import type { ConsultationRecord } from "../consultationform/model";
import { formatDate } from "@/core/utils/date-fmt";

export const AncPncVisitRisksOverview = () => {
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useLocalObservable(() => ({
        visitsState: DataState.data<ConsultationRecord[]>([
            {
                visitHistoryId: 1,
                visitDate: "2024-03-15T10:00:00Z",
                visitType: "ANC",
                status: "Follow-up",
                risks: "Mild anemia, Gestational diabetes risk",
                planOfManagement: "Iron supplements, blood sugar monitoring"
            } as any,
            {
                visitHistoryId: 2,
                visitDate: "2024-03-01T14:30:00Z",
                visitType: "ANC",
                status: "Booking Visit",
                risks: "Hyperemesis gravidarum",
                planOfManagement: "Dietary advice, anti-emetics prescribed"
            } as any
        ]),

        async load(patientId: string) {
            // API calls removed for UI-first development
        },
    }));

    useEffect(() => {
        // if (patientId) {
        //     store.load(patientId);
        // }
    }, [patientId, store]);

    return (
        <Observer>
            {() => {
                if (store.visitsState.isLoaded) {
                    const filteredVisits = store.visitsState.value
                        .filter(
                            (record) => record.risks && record.risks.trim() !== ""
                        )
                        .slice()
                        .reverse();

                    // 🚫 If no risks present in any visit, hide entire card
                    if (filteredVisits.length === 0) {
                        return null;
                    }

                    return (
                        <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
                            <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                                <Table className="w-full">
                                    <TableHeader className="bg-transparent">
                                        <TableRow className="border-b bg-transparent hover:bg-transparent">
                                            <TableHead className="w-[100px] text-primary font-bold">
                                                Visit Date
                                            </TableHead>
                                            <TableHead className="w-[120px] text-primary font-bold">
                                                Visit Type
                                            </TableHead>
                                            <TableHead className="w-[150px] text-primary font-bold">
                                                Status
                                            </TableHead>
                                            <TableHead className="min-w-[200px] text-primary font-bold">
                                                Risks
                                            </TableHead>
                                            <TableHead className="min-w-[250px] text-primary font-bold">
                                                Plan of Management
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>

                                    <TableBody>
                                        {filteredVisits.map((record) => (
                                            <TableRow key={record.visitHistoryId}>
                                                <TableCell className="align-top font-semibold truncate">
                                                    {record.visitDate
                                                        ? formatDate(new Date(record.visitDate))
                                                        : "-"}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <span className="capitalize">
                                                        {record.visitType ||
                                                            record.visitCategory ||
                                                            "-"}
                                                    </span>
                                                </TableCell>

                                                <TableCell className="align-top text-secondary">
                                                    {record.status || record.patientStatus || "-"}
                                                </TableCell>

                                                <TableCell className="align-top">
                                                    <div className="text-destructive font-semibold text-sm leading-relaxed whitespace-pre-wrap">
                                                        {record.risks}
                                                    </div>
                                                </TableCell>

                                                <TableCell className="align-top text-default italic whitespace-normal break-words">
                                                    {record.planOfManagement || "-"}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </DetailPanelContent>
                        </DetailPanelCard>
                    );
                }

                if (store.visitsState.isLoading) {
                    return (
                        <div className="p-4 space-y-2">
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-full" />
                        </div>
                    );
                }

                if (store.visitsState.isError) {
                    return (
                        <div className="p-4 text-center text-danger text-sm">
                            Failed to load visit records.
                        </div>
                    );
                }

                return null;
            }}
        </Observer>
    );
};

