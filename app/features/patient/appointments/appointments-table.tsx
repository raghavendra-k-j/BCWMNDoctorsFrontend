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
import { Badge } from "@/ui/components/badge";
import { useAppointmentStore } from "./context";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import { ApptStatus } from "@/domain/appt/models/appt-status";
import { Avatar } from "@/ui/components/avatar"; // or correct path where you placed Avatar

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/ui/components/dropdown-menu";
import { Button } from "@/ui/components/button/button";
import { PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes";
import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
//import { mapApptStatus } from "@/features/shared/utils/map-appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";
import { AppointmentPaymentStatusBadge } from "@/features/shared/components/badges/appointment-payment-status-badge";

function mapPaymentStatus(value: string): ApptPaymentStatus {
  return (
    Object.values(ApptPaymentStatus).find((s) => s.value === value) ??
    ApptPaymentStatus.INITIATED
  );
}


export function mapApptStatus(value: string) {
  return (
    Object.values(ApptStatus).find((s) => s.value === value) ??
    ApptStatus.DRAFT
  );
}

export function AppointmentsTable() {
  return <AppointmentsTableInner />;
}

function AppointmentsTableInner() {
  const store = useAppointmentStore();
  const [preview, setPreview] = useState<Appointment | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation(patientNamespace);

  const handleUploadReport = (appointment: Appointment) => {
    navigate(PatientUploadReportsRoute.replace(":id", String(appointment.id)));
  };

  const columns = useMemo<ColumnDef<Appointment>[]>(() => [
     {
  id: "doctor",
  headerRenderFn: () => t("doctor_label"),
  cellRenderFn: (a) => (
    <div className="flex items-center gap-2">
      <Avatar
        id={String( a.doctor)}   // adjust based on your data
        name={a.doctor}
        sizeClass="w-8 h-8"
        textSizeClass="text-sm"
      />
      <span>{a.doctor}</span>
    </div>
  ),
  width: { kind: "fixed", value: 200, min: 160 },
},

    {
      id: "visitType",
      headerRenderFn: () => t("visit_type_label"),
      cellRenderFn: (a) => a.visitType,
      width: { kind: "fixed", value: 180, min: 140 },
    },
    {
      id: "date",
      headerRenderFn: () => t("date_label"),
      cellRenderFn: (a) => formatDate(new Date(a.date)),
      width: { kind: "fixed", value: 140, min: 120 },
    },
    {
      id: "time",
      headerRenderFn: () => t("time_label"),
      cellRenderFn: (a) => a.time,
      width: { kind: "fixed", value: 140, min: 120 },
    },
    {
  id: "status",
  headerRenderFn: () => t("status_label"),
  cellRenderFn: (a) => (
    <AppointmentStatusBadge status={mapApptStatus(a.status)} />
  ),
  width: { kind: "fixed", value: 130, min: 100 },
},

    {
  id: "paymentStatus",
  headerRenderFn: () => t("payment_label"),
  cellRenderFn: (a) => (
    <AppointmentPaymentStatusBadge
      status={mapPaymentStatus(a.paymentStatus)}
      variant="outline"
      showIcon
    />
  ),
  width: { kind: "fixed", value: 150, min: 120 },
},

    {
      id: "actions",
      headerRenderFn: () => t("actions_label"),
      cellRenderFn: (a) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleUploadReport(a)}>
              {t("upload_report_action")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      width: { kind: "fixed", value: 120, min: 100 },
    },
  ], [t]);

  return (
    <div className="flex flex-col min-h-0 flex-1">
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.appointments.length === 0}
              isError={() => false}
              isLoaded={() => store.appointments.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(e) => (
                <div className="p-4 text-red-600">{e.message}</div>
              )}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentAppointments}
              emptyRenderFn={() => (
                <DataTableEmpty description={t("no_appointments")} />
              )}
            />
          )}
        </Observer>
      </div>

      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2">
                <div className="space-y-3">
                  {store.currentAppointments.length > 0 ? (
                    store.currentAppointments.map((a) => (
                      <div key={a.id} className="bg-white p-4 rounded-xl shadow-sm border">
                        <div className="font-semibold text-lg">{a.doctor}</div>
                        <div className="text-sm text-gray-600">
                          {t("visit_type_label")}: {a.visitType}
                        </div>
                        <div className="text-sm text-gray-600">
                          {t("date_label")}: {formatDate(new Date(a.date))}
                        </div>
                        <div className="text-sm text-gray-600">
                          {t("time_label")}: {a.time}
                        </div>
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex gap-2">
                            <Badge variant={a.status === "CONFIRMED" ? "default" : "secondary"}>
                              {a.status}
                            </Badge>
                            <Badge variant={a.paymentStatus === "SUCCESS" ? "default" : "secondary"}>
                              {a.paymentStatus}
                            </Badge>
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleUploadReport(a)}>
                                {t("upload_report_action")}
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      {t("no_appointments")}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Observer>
      </div>

      <div className="hidden sm:block">
        <Observer>
          {() => (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredAppointments.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      <div className="block sm:hidden">
        <Observer>
          {() => (
            <DataTableFooterMobile
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredAppointments.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {preview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[400px]">
            <h3 className="text-lg font-semibold mb-2">{t("appointment_details_title")}</h3>
            <p><strong>{t("doctor_label")}:</strong> {preview.doctor}</p>
            <p><strong>{t("date_label")}:</strong> {formatDate(new Date(preview.date))}</p>
            <p><strong>{t("time_label")}:</strong> {formatTime(new Date(`${preview.date} ${preview.time}`))}</p>
            <p><strong>{t("status_label")}:</strong> {preview.status}</p>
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
