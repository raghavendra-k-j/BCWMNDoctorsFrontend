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
import { fetchAllConsultations } from "../consultationform/services";
import type { ConsultationRecord } from "../consultationform/model";
import { VisitInternalCategory } from "@/domain/appt/models/visit-internal-category";
import { formatDate } from "@/core/utils/date-fmt";

export const AncPncVisitRisksOverview = () => {
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useLocalObservable(() => ({
        visitsState: DataState.init<ConsultationRecord[]>(),

        async load(patientId: string) {
            this.visitsState = DataState.loading();
            const res = await fetchAllConsultations(patientId, VisitInternalCategory.ANC_PNC.value);

            if (res.isData()) {
                // Return all visits
                this.visitsState = DataState.data(res.getData());
            } else {
                this.visitsState = DataState.error(res.getError());
            }
        },
    }));

    useEffect(() => {
        if (patientId) {
            store.load(patientId);
        }
    }, [patientId, store]);

    return (
        <Observer>
            {() => (
                <DetailPanelCard className="w-full flex flex-col overflow-hidden h-auto border-none shadow-none bg-transparent rounded-none">
                    <DetailPanelContent className="p-0 flex-1 overflow-x-auto overflow-y-auto max-h-[600px]">
                        {store.visitsState.isLoading && (
                            <div className="p-4 space-y-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        )}

                        {store.visitsState.isLoaded && (
                            <>
                                {store.visitsState.value.length === 0 ? (
                                    <div className="p-6 text-center text-secondary italic">
                                        No records found
                                    </div>
                                ) : (
                                    <Table className="w-full min-w-[1000px]">
                                        <TableHeader>
                                            <TableRow className="bg-muted/50">
                                                <TableHead className="w-[80px] text-primary font-bold"> #</TableHead>
                                                <TableHead className="w-[120px] text-primary font-bold">Visit Date</TableHead>
                                                <TableHead className="w-[120px] text-primary font-bold">Visit Type</TableHead>
                                                <TableHead className="w-[180px] text-primary font-bold">Status </TableHead>
                                                <TableHead className="min-w-[200px] text-primary font-bold">Risks</TableHead>
                                                <TableHead className="min-w-[250px] text-primary font-bold">Plan of Management</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {store.visitsState.value.slice().reverse().map((record: ConsultationRecord) => {
                                                const vType = (record.visitType || record.visitCategory || "").toLowerCase();
                                                const isAnc = vType.includes("anc");
                                                const isPnc = vType.includes("pnc");

                                                return (
                                                    <TableRow key={record.visitHistoryId} className="bg-white hover:bg-muted/30">
                                                        <TableCell className="align-top font-medium text-slate-900">#{record.visitId}</TableCell>
                                                        <TableCell className="align-top text-slate-700">
                                                            {record.visitDate ? formatDate(new Date(record.visitDate)) : "-"}
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            <span className="capitalize">{record.visitType || record.visitCategory || "-"}</span>
                                                        </TableCell>
                                                        <TableCell className="align-top text-slate-700">
                                                            {record.status || record.patientStatus || "-"}
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            {record.risks ? (
                                                                <div className="text-destructive font-medium bg-destructive/5 p-2 rounded border border-destructive/10 whitespace-pre-wrap text-sm leading-relaxed">
                                                                    {record.risks}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic text-sm">-</span>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className="align-top">
                                                            {record.planOfManagement ? (
                                                                <div className="text-slate-700 whitespace-pre-wrap text-sm leading-relaxed">
                                                                    {record.planOfManagement}
                                                                </div>
                                                            ) : (
                                                                <span className="text-slate-400 italic text-sm">-</span>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                        </TableBody>
                                    </Table>
                                )}
                            </>
                        )}

                        {store.visitsState.isError && (
                            <div className="p-8 text-center text-destructive">
                                Failed to load visit records. Please try again.
                            </div>
                        )}
                    </DetailPanelContent>
                </DetailPanelCard>
            )}
        </Observer>
    );
};

