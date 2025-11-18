import { useRef, useEffect, useMemo, useState } from "react";
import { Observer } from "mobx-react-lite";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError,
  DataTableLoader,
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Eye, FileText } from "lucide-react";
import { formatDate } from "@/core/utils/date-fmt";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

import {
  PatientLabRecordsContext,
  usePatientLabRecordsStore,
} from "./context";
import { PatientLabRecordsStore } from "./store";
import { LabRecordsHeader } from "./header";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";
import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

export default function LabRecordsPage() {
  const storeRef = useRef<PatientLabRecordsStore | null>(null);
  if (!storeRef.current) storeRef.current = new PatientLabRecordsStore();

  return (
    <PatientLabRecordsContext.Provider value={storeRef.current}>
      <PageInner />
    </PatientLabRecordsContext.Provider>
  );
}

function PageInner() {
  const store = usePatientLabRecordsStore();
  const { t } = useTranslation(patientNamespace);

  useEffect(() => {
    store.loadRecords();
  }, [store]);

  return (
    <AdminFixedMain>
      <LabRecordsHeader />
      <AdminDataTableContainer>
        <LabRecordsTable />
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}

function LabRecordsTable() {
  const store = usePatientLabRecordsStore();
  const [preview, setPreview] = useState<LabRecord | null>(null);
  const { t } = useTranslation(patientNamespace);

  const columns = useMemo(
    () => [
      {
        id: "testName",
        headerRenderFn: () => t("test_name_label"),
        cellRenderFn: (r: LabRecord) => <TwoColCell primaryText={r.testName} />,
      },
      {
        id: "testDate",
        headerRenderFn: () => t("test_date_label"),
        cellRenderFn: (r: LabRecord) => formatDate(new Date(r.testDate)),
      },
      {
        id: "conductedBy",
        headerRenderFn: () => t("conducted_by_label"),
        cellRenderFn: (r: LabRecord) => r.conductedBy,
      },
      {
        id: "suggestedBy",
        headerRenderFn: () => t("suggested_by_label"),
        cellRenderFn: (r: LabRecord) => r.suggestedBy,
      },
      {
        id: "report",
        headerRenderFn: () => t("report_label"),
        cellRenderFn: (r: LabRecord) =>
          r.reportUrl ? (
            <a
              href={r.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-blue-600 hover:underline"
            >
              <FileText size={14} /> {r.reportUrl.split("/").pop()}
            </a>
          ) : (
            <span className="text-gray-500 flex items-center gap-1">
              <FileText size={14} /> {t("report_not_uploaded")}
            </span>
          ),
      },
      {
        id: "paymentStatus",
        headerRenderFn: () => t("payment_label"),
        cellRenderFn: (r: LabRecord) => (
          <Badge
            variant={r.paymentStatus === "Completed" ? "default" : "secondary"}
          >
            {t(
              r.paymentStatus === "Completed"
                ? "payment_completed"
                : "payment_pending"
            )}
          </Badge>
        ),
      },
      {
        id: "actions",
        headerRenderFn: () => t("actions_label"),
        cellRenderFn: (r: LabRecord) => (
          <ActionCell
            actions={[
              {
                label: t("preview_action"),
                icon: Eye,
                onClick: () => setPreview(r),
              },
            ]}
          />
        ),
      },
    ],
    [t]
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* Desktop Table */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.records.length === 0}
              isError={() => false}
              isLoaded={() => store.records.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(err) => (
                <DataTableError message={err?.message || t("data_error")} />
              )}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentRecords}
              emptyRenderFn={() => (
                <DataTableEmpty description={t("no_lab_records")} />
              )}
            />
          )}
        </Observer>
      </div>

      {/* Mobile Table */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2">
                <div className="grid grid-cols-1 gap-4">
                  {store.currentRecords.map((record) => (
                    <div
                      key={record.id}
                      className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
                    >
                      <h3 className="font-semibold text-lg">{record.testName}</h3>
                      <p className="text-gray-600">
                        {t("test_date_label")}: {formatDate(new Date(record.testDate))}
                      </p>
                      <p className="text-gray-600">
                        {t("conducted_by_label")}: {record.conductedBy}
                      </p>
                      <p className="text-gray-600">
                        {t("suggested_by_label")}: {record.suggestedBy}
                      </p>
                      <p className="text-gray-600">
                        {t("report_label")}:{" "}
                        {record.reportUrl ? (
                          <a
                            href={record.reportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {record.reportUrl.split("/").pop()}
                          </a>
                        ) : (
                          t("report_not_uploaded")
                        )}
                      </p>
                      <Badge
                        variant={
                          record.paymentStatus === "Completed"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {t(
                          record.paymentStatus === "Completed"
                            ? "payment_completed"
                            : "payment_pending"
                        )}
                      </Badge>
                      <button
                        onClick={() => setPreview(record)}
                        className="mt-2 bg-primary-600 text-white px-3 py-1 rounded-md"
                      >
                        {t("preview_action")}
                      </button>
                    </div>
                  ))}
                  {store.currentRecords.length === 0 && (
                    <p className="text-center text-gray-500 mt-6">
                      {t("no_lab_records")}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </Observer>
      </div>

      {/* Desktop Footer */}
      <div className="hidden sm:block">
        <Observer>
          {() => (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredRecords.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* Mobile Footer */}
      <div className="block sm:hidden">
        <Observer>
          {() => (
            <DataTableFooterMobile
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredRecords.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">
              {preview.testName} - {t("preview_label")}
            </h2>
            <p className="text-gray-700 mb-3">
              {t("conducted_by_label")}: {preview.conductedBy}
            </p>
            <p className="text-gray-700 mb-3">
              {t("suggested_by_label")}: {preview.suggestedBy}
            </p>
            <p className="text-gray-700 mb-3">
              {t("test_date_label")}: {formatDate(new Date(preview.testDate))}
            </p>
            <p className="text-gray-700 mb-6">
              {t("report_label")}: {preview.reportUrl || t("report_not_uploaded")}
            </p>
            <button
              onClick={() => setPreview(null)}
              className="bg-gray-200 px-4 py-2 rounded-md"
            >
              {t("close_button")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
