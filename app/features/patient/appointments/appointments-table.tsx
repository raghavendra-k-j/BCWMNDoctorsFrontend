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

import { useAppointmentStore } from "./context";
import type { AppointmentApi } from "@/domain/patients/appointments/models/appointszod";

import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

import { useNavigate } from "react-router-dom";
import { MoreHorizontal, MoreVertical } from "lucide-react";

import { Avatar } from "@/ui/components/avatar";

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
import { AppointmentPaymentStatusBadge } from "@/features/shared/components/badges/appointment-payment-status-badge";

import { ApptStatus } from "@/domain/appt/models/appt-status";
import { ApptPaymentStatus } from "@/domain/appt/models/appt-payment-status";

function mapPaymentStatus(value: string): ApptPaymentStatus {
  return (
    Object.values(ApptPaymentStatus).find((s) => s.value === value) ??
    ApptPaymentStatus.INITIATED
  );
}

function mapApptStatus(value: string) {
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
  const [preview, setPreview] = useState<AppointmentApi | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation(patientNamespace);

  const handleUploadReport = (appointment: AppointmentApi) => {
    navigate(PatientUploadReportsRoute.replace(":id", String(appointment.apptId)));
  };

  // -------------------------------------
  // COLUMNS (UPDATED TO REAL API DATA)
  // -------------------------------------
  const columns = useMemo<ColumnDef<AppointmentApi>[]>(() => [
    {
      id: "doctor",
      headerRenderFn: () => t("doctor_label"),
      cellRenderFn: (a) => (
        <div className="flex items-center gap-2">
          <Avatar
            id={String(a.doctorInfo.doctorId)}
            name={`${a.doctorInfo.firstName} ${a.doctorInfo.lastName}`}
            sizeClass="w-8 h-8"
            textSizeClass="text-sm"
          />
          <span>
            {a.doctorInfo.firstName} {a.doctorInfo.lastName}
          </span>
        </div>
      ),
      width: { kind: "fixed", value: 200, min: 160 },
    },

    {
      id: "speciality",
      headerRenderFn: () => t("visit_type_label"),
      cellRenderFn: (a) => a.doctorInfo.speciality ?? "-",
      width: { kind: "fixed", value: 180, min: 140 },
    },

    {
      id: "date",
      headerRenderFn: () => t("date_label"),
      cellRenderFn: (a) => formatDate(new Date(a.slotInfo.startsAt)),
      width: { kind: "fixed", value: 140, min: 120 },
    },

    {
      id: "time",
      headerRenderFn: () => t("time_label"),
      cellRenderFn: (a) => formatTime(new Date(a.slotInfo.startsAt)),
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
          status={mapPaymentStatus(a.paymentInfo.status)}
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

  // -------------------------------------
  // MAIN UI
  // -------------------------------------
  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* DESKTOP VIEW */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.appointmentsState.isLoading}
              isError={() => store.appointmentsState.isError}
              isLoaded={() => store.appointmentsState.isLoaded}
              getError={() => store.appointmentsState.error}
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

      {/* MOBILE VIEW */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2 space-y-3">
                {store.currentAppointments.length > 0 ? (
                  store.currentAppointments.map((a) => (
                    <div
                      key={a.apptId}
                      className="bg-white p-4 rounded-xl shadow-sm border"
                    >
                      <div className="flex items-center gap-2 font-semibold text-lg">
                        <Avatar
                          id={String(a.doctorInfo.doctorId)}
                          name={`${a.doctorInfo.firstName} ${a.doctorInfo.lastName}`}
                          sizeClass="w-8 h-8"
                          textSizeClass="text-sm"
                        />
                        <span>
                          {a.doctorInfo.firstName} {a.doctorInfo.lastName}
                        </span>
                      </div>

                      <div className="text-sm text-gray-600">
                        {t("visit_type_label")}: {a.doctorInfo.speciality}
                      </div>

                      <div className="text-sm text-gray-600">
                        {t("date_label")}: {formatDate(new Date(a.slotInfo.startsAt))}
                      </div>

                      <div className="text-sm text-gray-600">
                        {t("time_label")}: {formatTime(new Date(a.slotInfo.startsAt))}
                      </div>

                      <div className="flex justify-between items-center mt-3">
                        <div className="flex gap-2">
                          <AppointmentStatusBadge status={mapApptStatus(a.status)} />
                          <AppointmentPaymentStatusBadge
                            status={mapPaymentStatus(a.paymentInfo.status)}
                            variant="outline"
                            showIcon
                          />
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
          )}
        </Observer>
      </div>

      {/* DESKTOP FOOTER */}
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

      {/* MOBILE FOOTER */}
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
    </div>
  );
}
