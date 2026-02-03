import { useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";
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
import { usePatientLabRecordsStore } from "./store";

/* ========================================================================
   #region Main Component
======================================================================== */

export function LabRecordsTable() {
  return (
    <>
      <LabRecordsMobileView />
      <LabRecordsDesktopTable />
    </>
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Desktop Components
======================================================================== */

function LabRecordsDesktopTable() {
  const store = usePatientLabRecordsStore();
  const t = store.t;
  const columns = useLabRecordsColumns();

  return (
    <AdminDataTableContainer>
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
              getData={() => store.labRecordsListState.value?.content ?? []}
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
        <LabRecordsDesktopFooter />
      </div>
    </AdminDataTableContainer>
  );
}

function LabRecordsDesktopFooter() {
  const store = usePatientLabRecordsStore();

  return (
    <div className="hidden sm:block">
      <Observer>
        {() =>
          store.labRecordsListState.isLoaded ? (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              totalItems={store.labRecordsListStateValue.totalElements}
              onPageChange={(page) => store.changePageNumber(page)}
              onPageSizeChange={(size) => store.changePageSize(size)}
            />
          ) : null
        }
      </Observer>
    </div>
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Desktop Columns
======================================================================== */

function useLabRecordsColumns() {
  const store = usePatientLabRecordsStore();
  const t = store.t;

  return useMemo<ColumnDef<LabRecord>[]>(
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
        id: "reportDoneAt",
        headerRenderFn: () => t("done_at", { ns: patientNamespace }),
        cellRenderFn: (record) => formatDate(record.reportDoneAt),
        width: { kind: "flex", weight: 1, min: 120 },
      },
      {
        id: "updatedAt",
        headerRenderFn: () => t("updated_at", { ns: patientNamespace }),
        cellRenderFn: (record) => formatDate(record.updatedAt),
        width: { kind: "flex", weight: 1, min: 120 },
      },
      {
        id: "reportName",
        headerRenderFn: () => t("report_name", { ns: patientNamespace }),
        cellRenderFn: (record) =>
          record.id ? (
            <button
              onClick={() => openReport(record.id)}
              className="block w-full max-w-[260px] text-start text-primary hover:underline truncate"
            >
              {record.reportName}
            </button>
          ) : (
            <span className="text-secondary flex items-center gap-1">
              {t("report_not_uploaded", { ns: patientNamespace })}
            </span>
          ),
        width: { kind: "flex", weight: 1, min: 180 },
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
      {
        id: "reportDoneFacilityName",
        headerRenderFn: () => t("facility_name", { ns: patientNamespace }),
        cellRenderFn: (record) => record.reportDoneFacilityName,
        width: { kind: "flex", weight: 1, min: 160 },
      },
    ],
    [t]
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Mobile Components
======================================================================== */

function LabRecordsMobileView() {
  const store = usePatientLabRecordsStore();
  const t = store.t;

  return (
    <div className="block sm:hidden min-h-[100dvh] flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto pb-24">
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
              const appError = toAppError(store.labRecordsListState.error);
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
              const records = store.labRecordsListState.value?.content ?? [];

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
                <div className="p-2 space-y-3">
                  {records.map((record) => (
                    <LabRecordMobileCard key={record.id} record={record} />
                  ))}
                </div>
              );
            }

            return null;
          }}
        </Observer>
      </div>
      <LabRecordsMobileFooter />
    </div>
  );
}

function LabRecordMobileCard({ record }: { record: LabRecord }) {
  const store = usePatientLabRecordsStore();
  const t = store.t;

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border-default">
      <p className="font-semibold text-lg">{record.reportType}</p>

      <p className="text-secondary mt-3">
        <strong>
          {t("report_name", {
            ns: patientNamespace,
          })}
          :
        </strong>{" "}
        <button
          onClick={() => openReport(record.id)}
          className="flex items-center justify-start text-left gap-1 text-primary hover:underline"
        >
          {record.reportName}
        </button>
      </p>

      <p className="text-secondary mt-2">
        <strong>
          {t("done_at", {
            ns: patientNamespace,
          })}
          :
        </strong>{" "}
        {formatDate(record.reportDoneAt)}
      </p>

      <p className="text-secondary mt-2">
        <strong>
          {t("updated_at", {
            ns: patientNamespace,
          })}
          :
        </strong>{" "}
        {formatDate(record.updatedAt)}
      </p>

      <p className="text-secondary mt-2">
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
  );
}

function LabRecordsMobileFooter() {
  const store = usePatientLabRecordsStore();

  return (
    <div className="sticky bottom-0 bg-white border-t z-10">
      <Observer>
        {() =>
          store.labRecordsListState.isLoaded ? (
            <DataTableFooterMobile
              currentPage={store.currentPage + 1} // UI is 1-based
              pageSize={store.pageSize}
              totalItems={store.labRecordsListStateValue.totalElements}
              onPageChange={(page) => store.changePageNumber(page - 1)} // 🔥 convert to 0-based
              onPageSizeChange={(size) => {
                store.changePageSize(size);
                store.changePageNumber(0); // 🔥 reset to first page
              }}
            />
          ) : null
        }
      </Observer>
    </div>
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Helpers
======================================================================== */

async function openReport(reportId: number) {
  try {
    const blob = await viewLabReport(reportId);
    const fileUrl = URL.createObjectURL(blob);
    window.open(fileUrl, "_blank");

    // cleanup
    setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
  } catch (error) {
    console.error("Failed to open report", error);
  }
}

/* ========================================================================
   #endregion
======================================================================== */
