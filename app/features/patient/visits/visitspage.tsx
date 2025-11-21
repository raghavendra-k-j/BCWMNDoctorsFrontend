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

import { useVisitStore } from "./context";
import type { Visit } from "@/domain/patients/visits/models/visit_model";

import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

import { Avatar } from "@/ui/components/avatar";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AppointmentPaymentStatusBadge } from "@/features/shared/components/badges/appointment-payment-status-badge";

import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

function mapApptStatus(value: string) {
  return (
    Object.values(ApptStatus).find((s) => s.value === value) ?? ApptStatus.DRAFT
  );
}

function mapPaymentStatus(value: string) {
  return (
    Object.values(ApptPaymentStatus).find((s) => s.value === value) ??
    ApptPaymentStatus.INITIATED
  );
}

export function VisitsTable() {
  return <VisitsTableInner />;
}

function VisitsTableInner() {
  const store = useVisitStore();
  const [preview, setPreview] = useState<Visit | null>(null);
  const { t } = useTranslation(patientNamespace);

  const columns = useMemo<ColumnDef<Visit>[]>(() => [
    {
      id: "doctor",
      headerRenderFn: () => t("doctor_label"),
      cellRenderFn: (v) => (
        <div className="flex items-center gap-2">
          <Avatar
            id={String(v.doctor)}
            name={v.doctor}
            sizeClass="w-8 h-8"
            textSizeClass="text-sm"
          />
          <span>{v.doctor}</span>
        </div>
      ),
      width: { kind: "fixed", value: 200, min: 160 },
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
        <AppointmentStatusBadge status={mapApptStatus(v.status)} />
      ),
      width: { kind: "fixed", value: 130, min: 100 },
    },
    {
      id: "payment",
      headerRenderFn: () => t("payment_label"),
      cellRenderFn: (v) => (
        <AppointmentPaymentStatusBadge
          status={mapPaymentStatus(v.paymentStatus)}
          variant="outline"
          showIcon
        />
      ),
      width: { kind: "fixed", value: 150, min: 120 },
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
              errorRenderFn={(e) => (
                <div className="p-4 text-red-600">{e.message}</div>
              )}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentVisits}
              emptyRenderFn={() => (
                <DataTableEmpty description={t("no_visits")} />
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
                <div className="space-y-3">

                  {store.currentVisits.length > 0 ? (
                    store.currentVisits.map((v) => (
                      <div key={v.id} className="bg-white p-4 rounded-xl shadow-sm border">

                        <div className="flex items-center gap-2 font-semibold text-lg">
                          <Avatar
                            id={String(v.doctor)}
                            name={v.doctor}
                            sizeClass="w-8 h-8"
                            textSizeClass="text-sm"
                          />
                          <span>{v.doctor}</span>
                        </div>

                        <div className="text-sm text-gray-600">{t("patient_label")}: {v.patient}</div>
                        <div className="text-sm text-gray-600">{t("department_label")}: {v.department}</div>
                        <div className="text-sm text-gray-600">{t("date_label")}: {formatDate(new Date(v.date))}</div>
                        <div className="text-sm text-gray-600">{t("time_label")}: {v.time}</div>

                        <div className="flex gap-2 mt-3">
                          <AppointmentStatusBadge status={mapApptStatus(v.status)} />
                          <AppointmentPaymentStatusBadge
                            status={mapPaymentStatus(v.paymentStatus)}
                            variant="outline"
                            showIcon
                          />
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      {t("no_visits")}
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}
        </Observer>
      </div>

      {/* Footer (Desktop) */}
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

      {/* Footer (Mobile) */}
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

            <p><strong>{t("status_label")}:</strong>
              <AppointmentStatusBadge status={mapApptStatus(preview.status)} />
            </p>

            <p><strong>{t("payment_label")}:</strong>
              <AppointmentPaymentStatusBadge
                status={mapPaymentStatus(preview.paymentStatus)}
                variant="outline"
                showIcon
              />
            </p>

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
