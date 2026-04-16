import { useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate } from "@/core/utils/date-fmt";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef,
} from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import {
  DataTableEmpty,
  DataTableError,
} from "@/features/shared/components/datatable/components";
import { OverflowCell } from '@/features/shared/components/table-cells/overflow-cell';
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
    <DataTableContainer>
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
                    appError={appError}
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
    </DataTableContainer>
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
        width: { kind: "flex", weight: 1, min: 150 },
      },

      {
        id: "reportName",
        headerRenderFn: () => t("report_name", { ns: patientNamespace }),
        cellRenderFn: (record) =>
          record.id ? (
            <button
              onClick={() => openReport(record.id)}
              className="block w-full min-w-0 text-start text-primary hover:underline"
            >
              <OverflowCell text={record.reportOriginalName} />
            </button>
          ) : (
            <span className="text-secondary flex items-center gap-1">
              {t("report_not_uploaded", { ns: patientNamespace })}
            </span>
          ),
        width: { kind: "flex", weight: 1, min: 180, max: 260 },
      },

      {
        id: "reportDoneFacilityName",
        headerRenderFn: () => t("facility_name", { ns: patientNamespace }),
        cellRenderFn: (record) => (
          <OverflowCell text={record.reportDoneFacilityName || "-"} />
        ),
        width: { kind: "flex", weight: 1, min: 160, max: 200 },
      },

      {
        id: "updatedAt",
        headerRenderFn: () => t("updated_at", { ns: patientNamespace }),
        cellRenderFn: (record) => formatDate(record.updatedAt),
        width: { kind: "flex", weight: 1, min: 120 },
      },
      {
        id: "updatedBy",
        headerRenderFn: () => t("updated_by", { ns: patientNamespace }),
        cellRenderFn: (record) => record.updatedBy,
        width: { kind: "flex", weight: 1, min: 120 },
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
                    appError={appError}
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
      {/* Header */}
      <div className="flex items-center justify-between h-10 border-b border-default mb-3">
        <div className="font-semibold text-base">{record.reportType}</div>
      </div>

      {/* Details */}
      <div className="text-sm text-secondary space-y-2">
        <div>
          <span className="font-medium text-default">
            {t("report_name", {
              ns: patientNamespace,
            })}
          </span>
          :{" "}
          <button
            onClick={() => openReport(record.id)}
            className="block w-full max-w-[260px] text-start text-primary hover:underline truncate"
          >
            {record.reportOriginalName}
          </button>
        </div>

        <div>
          <span className="font-medium text-default">
            {t("done_at", {
              ns: patientNamespace,
            })}
          </span>
          : {formatDate(record.reportDoneAt)}
        </div>

        <div>
          <span className="font-medium text-default">
            {t("updated_at", {
              ns: patientNamespace,
            })}
          </span>
          : {formatDate(record.updatedAt)}
        </div>

        <div>
          <span className="font-medium text-default">
            {t("facility_name", {
              ns: patientNamespace,
            })}
          </span>
          <span className="text-secondary max-w-full whitespace-normal break-words overflow-wrap-anywhere">
            : {record.reportDoneFacilityName || "-"}
          </span>
        </div>

        <div>
          <span className="font-medium text-default">
            {t("updated_by", {
              ns: patientNamespace,
            })}
          </span>
          : {record.updatedBy}
        </div>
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
              onPageChange={(page) => store.changePageNumber(page - 1)}
              onPageSizeChange={(size) => {
                store.changePageSize(size);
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
