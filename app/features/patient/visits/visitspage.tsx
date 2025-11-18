import React, { useState, useMemo } from "react";
import { Observer } from "mobx-react-lite";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef,
} from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableLoader,
} from "@/features/shared/components/datatable/data-table-state-views";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { Badge } from "@/ui/components/badge";
import { useVisitStore } from "./context";
import type { Visit } from "@/domain/patients/visits/models/visit_model";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

export function VisitsTable() {
  return <VisitsTableInner />;
}

function VisitsTableInner() {
  const store = useVisitStore();
  const [preview, setPreview] = useState<Visit | null>(null);
  const { t } = useTranslation(patientNamespace);

  const columns = useMemo<ColumnDef<Visit>[]>(() => [
    {
      id: "patient",
      headerRenderFn: () => t("patient_label"),
      cellRenderFn: (v) => v.patient,
    },
    {
      id: "doctor",
      headerRenderFn: () => t("doctor_label"),
      cellRenderFn: (v) => v.doctor,
    },
    {
      id: "department",
      headerRenderFn: () => t("department_label"),
      cellRenderFn: (v) => v.department,
    },
    {
      id: "date",
      headerRenderFn: () => t("date_label"),
      cellRenderFn: (v) => formatDate(new Date(v.date)),
    },
    {
      id: "time",
      headerRenderFn: () => t("time_label"),
      cellRenderFn: (v) => v.time,
    },
    {
      id: "status",
      headerRenderFn: () => t("status_label"),
      cellRenderFn: (v) => (
        <Badge variant={v.status === "Completed" ? "default" : "secondary"}>
          {t(v.status === "Completed" ? "status_completed" : "status_pending")}
        </Badge>
      ),
    },
    {
      id: "payment",
      headerRenderFn: () => t("payment_label"),
      cellRenderFn: (v) => (
        <Badge variant={v.paymentStatus === "Paid" ? "default" : "secondary"}>
          {t(v.paymentStatus === "Paid" ? "payment_completed" : "payment_pending")}
        </Badge>
      ),
    },
  ], [t]);

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* Desktop Table */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.visits.length === 0}
              isError={() => false}
              isLoaded={() => store.visits.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(e) => <div className="p-4 text-red-600">{e.message}</div>}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentVisits}
              emptyRenderFn={() => <DataTableEmpty description={t("no_visits")} />}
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
                <div className="space-y-3">
                  {store.currentVisits.length > 0 ? (
                    store.currentVisits.map((v) => (
                      <div key={v.id} className="bg-white p-4 rounded-xl shadow-sm border">
                        <div className="font-semibold text-lg">{v.patient}</div>
                        <div className="text-sm text-gray-600">{t("doctor_label")}: {v.doctor}</div>
                        <div className="text-sm text-gray-600">{t("department_label")}: {v.department}</div>
                        <div className="text-sm text-gray-600">{t("date_label")}: {formatDate(new Date(v.date))}</div>
                        <div className="text-sm text-gray-600">{t("time_label")}: {v.time}</div>
                        <div className="flex gap-2 mt-2">
                          <Badge variant={v.status === "Completed" ? "default" : "secondary"}>
                            {t(v.status === "Completed" ? "status_completed" : "status_pending")}
                          </Badge>
                          <Badge variant={v.paymentStatus === "Paid" ? "default" : "secondary"}>
                            {t(v.paymentStatus === "Paid" ? "payment_completed" : "payment_pending")}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">{t("no_visits")}</div>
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
              totalItems={store.filteredVisits.length}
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
              totalItems={store.filteredVisits.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[400px]">
            <h3 className="text-lg font-semibold mb-2">{t("visit_details_title")}</h3>
            <p><strong>{t("patient_label")}:</strong> {preview.patient}</p>
            <p><strong>{t("doctor_label")}:</strong> {preview.doctor}</p>
            <p><strong>{t("department_label")}:</strong> {preview.department}</p>
            <p><strong>{t("date_label")}:</strong> {formatDate(new Date(preview.date))}</p>
            <p><strong>{t("time_label")}:</strong> {formatTime(new Date(`${preview.date} ${preview.time}`))}</p>
            <p><strong>{t("status_label")}:</strong> {t(preview.status === "Completed" ? "status_completed" : "status_pending")}</p>
            <p><strong>{t("payment_label")}:</strong> {t(preview.paymentStatus === "Paid" ? "payment_completed" : "payment_pending")}</p>
            <button
              onClick={() => setPreview(null)}
              className="mt-4 px-4 py-2 bg-gray-200 rounded-md"
            >
              {t("close_button")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
