import { useEffect } from "react";
import { useNavigate } from "react-router";
import { Observer, useLocalObservable } from "mobx-react-lite";
import { Eye } from "lucide-react";

import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle,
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
import { Button } from "@/ui/components/button";

import { usePatientDetailsStore } from "../details/context";
import {
  getLabRecords,
  viewLabReport,
} from "@/domain/patients/labrecords/services/lab_record_service";
import { DataState } from "@/ui/utils/data-state";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { formatDate } from "@/core/utils/date-fmt";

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

    async viewReport(record: LabRecord) {
      const blob = await viewLabReport(record.id);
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
        <DetailPanelCard className="@container/lab w-full">

          {/* ================= HEADER ================= */}
          <DetailPanelHeader
            className="
              flex flex-row gap-3
              @md/lab:flex-row
              @md/lab:items-center
              @md/lab:justify-between
            "
          >
            <DetailPanelTitle>
              Recent Lab Reports, Tests & Scans
            </DetailPanelTitle>

            <Button
              size="sm"
              className="self-start @md/lab:self-auto"
              onClick={() => navigate("../medical-records")}
            >
              View More
            </Button>
          </DetailPanelHeader>

          {/* ================= CONTENT ================= */}
          <DetailPanelContent className="p-0">

            {/* ---------- LOADING ---------- */}
            {store.state.isLoading && (
              <div className="p-4 space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            )}

            {/* ---------- DATA ---------- */}
            {store.state.isLoaded && (
              <>
                {store.state.value.length === 0 ? (
                  <div className="p-6 text-center text-secondary">
                    No records found
                  </div>
                ) : (
                  <Table>

                    {/* ===== TABLE HEADER ===== */}
                    <TableHeader>
                      <TableRow>
                        <TableHead>
                          Report Type
                        </TableHead>

                        <TableHead  className="min-w-[130px] max-w-[150px]">
                          Test Date
                        </TableHead>

                        <TableHead >
                          Report Name
                        </TableHead>

                    
                      </TableRow>
                    </TableHeader>

                    {/* ===== TABLE BODY ===== */}
                    <TableBody>
                      {store.state.value.map((record) => (
                        <TableRow key={record.id}>

                          {/* Test Name */}
                          <TableCell className="font-medium">
                            {record.reportType}
                          </TableCell>

                          {/* Date */}
                          <TableCell>
                            {formatDate(record.reportDoneAt)}
                          </TableCell>
                            {/* Facility Name */}
                            

                          {/* File */}
                          <TableCell className="align-top">
                            <Button
                              variant="link"
                              onClick={() => store.viewReport(record)}
                              className="
                                p-0 h-auto
                                text-left
                                max-w-full
                                whitespace-normal
                                break-all
                                leading-snug
                                truncate
                               
                              "
                            >
                              <span className="inline">
                                {record.reportName}
                              </span>
                            </Button>
                          </TableCell>
                          

                        </TableRow>
                      ))}
                    </TableBody>

                  </Table>
                )}
              </>
            )}

            {/* ---------- ERROR ---------- */}
            {store.state.isError && (
              <div className="p-4 text-center text-danger">
                Failed to load lab records.
              </div>
            )}

          </DetailPanelContent>
        </DetailPanelCard>
      )}
    </Observer>
  );
};
