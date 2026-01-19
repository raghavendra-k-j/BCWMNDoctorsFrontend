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
        patientId,
        pageNumber: 0,
        pageSize: 5,
        sortBy: "createdAt",
        sortDirection: "descending",
      });

      this.state = res.isData()
        ? DataState.data(res.getData().content)
        : DataState.error(res.getError());
    },
    async viewReport(report: LabRecord) {
      const blob = await viewLabReport(report.id);
      const fileUrl = URL.createObjectURL(blob);
      window.open(fileUrl, "_blank");
      setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
    },
  }));

  useEffect(() => {
    store.load();
  }, [patientId]);

  return (
    <Observer>
      {() => (
        <DetailPanelCard className="@container">
          {/* Header */}
          <DetailPanelHeader
            className="
              flex flex-col gap-3
              @md:flex-row @md:items-center @md:justify-between
            "
          >
            <DetailPanelTitle>
              Recent Lab Reports, Tests & Scans
            </DetailPanelTitle>

            <Button
              className="self-start @md:self-auto"
              onClick={() => navigate("../medical-records")}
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
                                    <div className="p-6 text-center text-secondary">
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
                            <div className="p-4 text-center text-danger">
                                Failed to load reports.
                            </div>
                        )}
                    </DetailPanelContent>
        </DetailPanelCard>
      )}
    </Observer>
  );
};
