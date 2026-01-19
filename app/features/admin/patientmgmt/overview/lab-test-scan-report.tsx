import { AdminScrollableContainer } from "@/features/shared/components/admin-containers/admin-scrollable-container";
import { DetailPanelCard, DetailPanelHeader, DetailPanelTitle, DetailPanelContent, DetailPanelItem } from "@/features/shared/components/card/detail-panel-card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/ui/components/table";
import { Skeleton } from "@/ui/components/skeleton";
import { Observer } from "mobx-react-lite";
import { usePatientDetailsStore } from "../details/context";
import { UnderDevelopmentBanner } from "@/features/shared/components/banners/under-development-panel";
import { useLocalObservable } from "mobx-react-lite";
import { useEffect } from "react";
import { useNavigate } from "react-router";
import { getLabRecords, viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";
import { DataState } from "@/ui/utils/data-state";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { formatDate } from "@/core/utils/date-fmt";
import { Eye } from "lucide-react";
import { Button } from "@/ui/components/button";

export const LabTestScanReport: React.FC = () => {
    const navigate = useNavigate();
    const patientDetailsStore = usePatientDetailsStore();
    const patientId = patientDetailsStore.patientId;

    const store = useLocalObservable(() => ({
        state: DataState.init<LabRecord[]>(),
        async load() {
            this.state = DataState.loading();
            const res = await getLabRecords({
                patientId: patientId,
                pageNumber: 0,
                // Using 0 as requested by user, assuming it means fetch all or default large size
                // However, logically passing 0 size usually returns nothing or default. 
                // Using 1000 to be safe if 0 acts weird, but user said 0. 
                // Let's stick to what user explicitly asked: "lab record size": 0
                pageSize: 5,
                sortBy: "createdAt",
                sortDirection: "descending"
            });

            if (res.isData()) {
                // The service returns a paginated response, we just want the content list
                this.state = DataState.data(res.getData().content);
            } else {
                this.state = DataState.error(res.getError());
            }
        },
        async viewReport(report: LabRecord) {
            try {
                const blob = await viewLabReport(report.id);
                // Create object URL and open in new tab
                const fileUrl = window.URL.createObjectURL(blob);
                window.open(fileUrl, '_blank');

                // Cleanup after a delay (optional but good practice)
                setTimeout(() => window.URL.revokeObjectURL(fileUrl), 10000);
            } catch (error) {
                console.error("Failed to view report", error);
            }
        }
    }));

    useEffect(() => {
        store.load();
    }, [patientId]);

    return (
        <Observer>
            {() => (
                <DetailPanelCard>
                    <DetailPanelHeader className=" items-center justify-between">
                        <DetailPanelTitle>Recent Lab Reports and Tests & Scans</DetailPanelTitle>
                        <Button 
                            onClick={() => navigate("../medical-records")}
                            //className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium text-sm transition-colors"
                        >
                            View More
                        </Button>
                    </DetailPanelHeader>
                    <DetailPanelContent className="p-0">
                        {store.state.isLoading && (
                            <div className="p-4 space-y-2">
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                                <Skeleton className="h-8 w-full" />
                            </div>
                        )}

                        {store.state.isLoaded && (
                            <>
                                {store.state.value.length === 0 ? (
                                    <div className="p-6 text-center text-gray-500">
                                        No records found
                                    </div>
                                ) : (
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-1/4">Test Name</TableHead>
                                                <TableHead className="w-1/4">Date</TableHead>
                                                <TableHead className="w-1/4">File Name</TableHead>
                                              
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {store.state.value.map((record) => (
                                                <TableRow key={record.id}>
                                                    <TableCell className="font-medium">{record.reportType}</TableCell>
                                                    <TableCell>{formatDate(record.reportDoneAt)}</TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="link"
                                                            className="p-0 h-auto font-normal text-primary underline"
                                                            onClick={() => store.viewReport(record)}
                                                        >
                                                            {record.reportName}
                                                        </Button>
                                                    </TableCell>
                                                    
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                )}
                            </>
                        )}

                        {store.state.isError && (
                            <div className="p-4 text-center text-red-500">
                                Failed to load reports.
                            </div>
                        )}
                    </DetailPanelContent>
                </DetailPanelCard>
            )}
        </Observer>
    );
}