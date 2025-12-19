import { useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef,
} from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import {
  DataTableEmpty,
  DataTableError,
} from "@/features/shared/components/datatable/data-table-state-views";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { patientNamespace } from "@/i18n/namespaces";
import { Badge } from "@/ui/components/badge";
import { FileText } from "lucide-react";
import { usePatientLabRecordsStore } from "./store";
import { viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";

export function LabRecordsTable() {
  const store = usePatientLabRecordsStore();
  const t = store.t;

  // ✅ OPEN REPORT USING BLOB
  const openReport = async (reportId: number) => {
    try {
      const blob = await viewLabReport(reportId);
      const fileUrl = URL.createObjectURL(blob);
      window.open(fileUrl, "_blank");

      // cleanup
      setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
    } catch (error) {
      console.error("Failed to open report", error);
    }
  };

  const columns = useMemo<ColumnDef<LabRecord>[]>(
    () => [
      {
        id: "reportType",
        headerRenderFn: () => t("report_type", { ns: patientNamespace }),
        cellRenderFn: (record) => (
          <TwoColCell primaryText={record.reportType} />
        ),
        width: { kind: "flex", weight: 1, min: 150 },
      },
      {
        id: "reportName",
        headerRenderFn: () => t("report_name", { ns: patientNamespace }),
        cellRenderFn: (record) =>
          record.id ? (
            <button
              onClick={() => openReport(record.id)}
              className="flex items-center gap-1 text-blue-600 hover:underline"
            >
              <FileText size={14} />
              {record.reportName}
            </button>
          ) : (
            <span className="text-gray-500 flex items-center gap-1">
              <FileText size={14} />
              {t("report_not_uploaded", { ns: patientNamespace })}
            </span>
          ),
        width: { kind: "flex", weight: 1, min: 180 },
      },
      {
        id: "reportDoneAt",
        headerRenderFn: () => t("done_at", { ns: patientNamespace }),
        cellRenderFn: (record) => formatDate(record.reportDoneAt),
        width: { kind: "flex", weight: 1, min: 120 },
      },
      {
        id: "reportDoneFacilityName",
        headerRenderFn: () => t("facility_name", { ns: patientNamespace }),
        cellRenderFn: (record) => record.reportDoneFacilityName,
        width: { kind: "flex", weight: 1, min: 160 },
      },
      {
        id: "reportDoneLocation",
        headerRenderFn: () => t("location_table", { ns: patientNamespace }),
        cellRenderFn: (record) => (
          <Badge variant="outline">
            {record.reportDoneLocation === "Internal"
              ? t("internal", { ns: patientNamespace })
              : t("external", { ns: patientNamespace })}
          </Badge>
        ),
        width: { kind: "flex", weight: 1, min: 100 },
      },
    ],
    [t]
  );

  return (
    <AdminDataTableContainer>
      <div className="flex flex-col min-h-0 flex-1">
        {/* DESKTOP TABLE */}
        <div className="hidden sm:flex flex-col min-h-0 flex-1">
          <Observer>
            {() => (
              <DataTable
                columns={columns}
                isInit={() => store.labRecordsListState.isInit}
                isLoading={() => store.labRecordsListState.isLoading}
                isError={() => store.labRecordsListState.isError}
                isLoaded={() => store.labRecordsListState.isLoaded}
                getError={() => store.labRecordsListState.error}
                getData={() =>
                  store.labRecordsListState.value?.content ?? []
                }
                errorRenderFn={(error) => {
                  const appError = toAppError(error);
                  return (
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{
                        onRetry: () => store.loadRecords(),
                      }}
                    />
                  );
                }}
                emptyRenderFn={() => {
                  const description = store.hasSearchOrFilters
                    ? t("no_results_description", {
                        ns: patientNamespace,
                      })
                    : t("no_lab_records", {
                        ns: patientNamespace,
                      });

                  return <DataTableEmpty description={description} />;
                }}
              />
            )}
          </Observer>
        </div>

        {/* MOBILE VIEW */}
        <div className="block sm:hidden flex-1 overflow-hidden">
          <Observer>
            {() => {
              if (store.labRecordsListState.isLoading) {
                return (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-500">Loading...</div>
                  </div>
                );
              }

              if (store.labRecordsListState.isError) {
                const appError = toAppError(
                  store.labRecordsListState.error
                );
                return (
                  <div className="p-4">
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{
                        onRetry: () => store.loadRecords(),
                      }}
                    />
                  </div>
                );
              }

              if (store.labRecordsListState.isLoaded) {
                const records =
                  store.labRecordsListState.value?.content ?? [];

                if (records.length === 0) {
                  const description = store.hasSearchOrFilters
                    ? t("no_results_description", {
                        ns: patientNamespace,
                      })
                    : t("no_lab_records", {
                        ns: patientNamespace,
                      });

                  return (
                    <div className="flex items-center justify-center h-full">
                      <DataTableEmpty description={description} />
                    </div>
                  );
                }

                return (
                  <div className="h-full flex flex-col p-2 space-y-3 overflow-y-auto">
                    {records.map((record) => (
                      <div
                        key={record.id}
                        className="bg-white p-4 rounded-xl shadow-sm border"
                      >
                        <p className="font-semibold text-lg">
                          {record.reportType}
                        </p>

                        <p className="text-gray-700 mt-3">
                          <strong>
                            {t("report_name", {
                              ns: patientNamespace,
                            })}
                            :
                          </strong>{" "}
                          <button
                            onClick={() => openReport(record.id)}
                            className="text-blue-600 underline inline-flex items-center gap-1"
                          >
                            <FileText size={14} />
                            {record.reportName}
                          </button>
                        </p>

                        <p className="text-gray-700 mt-2">
                          <strong>
                            {t("done_at", {
                              ns: patientNamespace,
                            })}
                            :
                          </strong>{" "}
                          {formatDate(record.reportDoneAt)}
                        </p>

                        <p className="text-gray-700 mt-2">
                          <strong>
                            {t("facility_name", {
                              ns: patientNamespace,
                            })}
                            :
                          </strong>{" "}
                          {record.reportDoneFacilityName}
                        </p>

                        <div className="mt-3">
                          <Badge variant="outline">
                            {record.reportDoneLocation === "Internal"
                              ? t("internal", {
                                  ns: patientNamespace,
                                })
                              : t("external", {
                                  ns: patientNamespace,
                                })}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              }

              return null;
            }}
          </Observer>
        </div>

        {/* DESKTOP FOOTER */}
        <div className="hidden sm:block">
          <Observer>
            {() =>
              store.labRecordsListState.isLoaded ? (
                <DataTableFooter
                  currentPage={store.currentPage}
                  pageSize={store.pageSize}
                  totalItems={
                    store.labRecordsListStateValue.totalElements
                  }
                  onPageChange={(page) =>
                    store.changePageNumber(page)
                  }
                  onPageSizeChange={(size) =>
                    store.changePageSize(size)
                  }
                />
              ) : null
            }
          </Observer>
        </div>

        {/* MOBILE FOOTER */}
        <div className="block sm:hidden">
          <Observer>
            {() =>
              store.labRecordsListState.isLoaded ? (
                <DataTableFooterMobile
                  currentPage={store.currentPage + 1}
                  pageSize={store.pageSize}
                  totalItems={
                    store.labRecordsListStateValue.totalElements
                  }
                  onPageChange={(page) =>
                    store.changePageNumber(page)
                  }
                  onPageSizeChange={(size) =>
                    store.changePageSize(size)
                  }
                />
              ) : null
            }
          </Observer>
        </div>
      </div>
    </AdminDataTableContainer>
  );
}
