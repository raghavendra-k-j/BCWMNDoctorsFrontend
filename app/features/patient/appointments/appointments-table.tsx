import React, { useMemo, useEffect } from "react";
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

import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

import { useNavigate } from "react-router-dom";
import { Avatar } from "@/ui/components/avatar";
import { useTranslation } from "react-i18next";
import { patientNamespace } from "@/i18n/namespaces";

import { AppointmentStatusBadge } from "@/features/shared/components/badges/appointment-status-badge";
import { AppointmentPaymentStatusBadge } from "@/features/shared/components/badges/appointment-payment-status-badge";

import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";

export function AppointmentsTable() {
  return <AppointmentsTableInner />;
}

function AppointmentsTableInner() {
  const store = useAppointmentStore();
  const navigate = useNavigate();
  const { t } = useTranslation(patientNamespace);

  useEffect(() => {
    store.setNavigator(navigate);
  }, [navigate, store]);

  const columns = useMemo<ColumnDef<ApptListItem>[]>(() => [
    {
      id: "doctor",
      headerRenderFn: () => t("doctor_label"),
      cellRenderFn: (a) => (
        <div className="flex items-center gap-2 cursor-pointer">
          <Avatar
            id={a.apptId}
            name={`${a.doctorFirstName} ${a.doctorLastName}`}
            sizeClass="w-8 h-8"
            textSizeClass="text-sm"
          />
          <span>
            {a.doctorFirstName} {a.doctorLastName}
          </span>
        </div>
      ),
      width: { kind: "fixed", value: 200, min: 160 },
    },

    {
      id: "date",
      headerRenderFn: () => t("appointment_date"),
      cellRenderFn: (a) => formatDate(a.slotStartsAt),
      width: { kind: "fixed", value: 140, min: 120 },
    },

    {
      id: "time",
      headerRenderFn: () => t("appointment_time_label"),
      cellRenderFn: (a) => formatTime(a.slotStartsAt),
      width: { kind: "fixed", value: 140, min: 120 },
    },

    {
      id: "status",
      headerRenderFn: () => t("appointment_status_label"),
      cellRenderFn: (a) => <AppointmentStatusBadge status={a.status} />,
      width: { kind: "fixed", value: 130, min: 100 },
    },

    {
      id: "paymentStatus",
      headerRenderFn: () => t("appointment_payment_label"),
      cellRenderFn: (a) => (
        <AppointmentPaymentStatusBadge
          status={a.paymentStatus}
          variant="outline"
          showIcon
        />
      ),
      width: { kind: "fixed", value: 150, min: 120 },
    },

    {
      id: "actions",
      headerRenderFn: () => t("actions_label"),
      sticky: "right",
      width: { kind: "fixed", value: 160, min: 140 },
      cellRenderFn: (a) => (
        <ActionCell
          actions={[
            {
              label: t("upload_report_action"),
              onClick: () => store.navigateToPatientUploadReportsRoute(a.apptId),
            },
            {
              label: t("view_details_action"),
              onClick: () => store.navigateToAppointmentDetails(a.apptId),
            },
          ]}
        />
      ),
    },
  ], [t, store]);

  return (
    <div className="flex flex-col min-h-0 flex-1">

      {/* DESKTOP TABLE */}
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
              loadingRenderFn={() => <DataTableLoader />}
              errorRenderFn={(e) => (
                <div className="p-4 text-red-600">{e.message}</div>
              )}
              getData={() => store.currentAppointments}
              emptyRenderFn={() => (
                <DataTableEmpty description={t("no_appointments")} />
              )}
              onRowClick={(appt) =>
                store.navigateToAppointmentDetails(appt.apptId)
              }
            />
          )}
        </Observer>
      </div>

      {/* MOBILE LIST */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col p-2 space-y-3 overflow-y-auto">
              {store.currentAppointments.length > 0 ? (
                store.currentAppointments.map((a) => (
                  <div
                    key={a.apptId}
                    className="bg-white p-4 rounded-xl shadow-sm border"
                  >
                    {/* Top section */}
                    <div className="flex items-center justify-between">
                      <div
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={() =>
                          store.navigateToAppointmentDetails(a.apptId)
                        }
                      >
                        <Avatar
                          id={a.apptId}
                          name={`${a.doctorFirstName} ${a.doctorLastName}`}
                          sizeClass="w-8 h-8"
                          textSizeClass="text-sm"
                        />
                        <span className="font-semibold text-lg">
                          {a.doctorFirstName} {a.doctorLastName}
                        </span>
                      </div>

                      {/* MOBILE ACTIONS */}
                      <ActionCell
                        actions={[
                          {
                            label: t("upload_report_action"),
                            onClick: () =>
                              store.navigateToPatientUploadReportsRoute(a.apptId),
                          },
                          {
                            label: t("view_details_action"),
                            onClick: () =>
                              store.navigateToAppointmentDetails(a.apptId),
                          },
                        ]}
                      />
                    </div>

                    {/* Details */}
                    <div className="text-sm text-gray-600 mt-2">
                      {t("visit_type_label")}: -
                    </div>

                    <div className="text-sm text-gray-600">
                      {t("date_label")}: {formatDate(a.slotStartsAt)}
                    </div>

                    <div className="text-sm text-gray-600">
                      {t("time_label")}: {formatTime(a.slotStartsAt)}
                    </div>

                    <div className="flex gap-2 mt-3">
                      <AppointmentStatusBadge status={a.status} />
                      <AppointmentPaymentStatusBadge
                        status={a.paymentStatus}
                        variant="outline"
                        showIcon
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-4">
                  {t("no_appointments")}
                </div>
              )}
            </div>
          )}
        </Observer>
      </div>

      {/* DESKTOP FOOTER - FIXED FOR SERVER-SIDE PAGINATION */}
      <div className="hidden sm:block">
        <Observer>
          {() => (
            <DataTableFooter
              currentPage={store.currentPage + 1} // Convert 0-based to 1-based for display
              pageSize={store.entriesPerPage}
              totalItems={store.totalElements} // ✅ Use totalElements from server
              onPageChange={(p) => store.changePageNumber(p - 1)} // Convert back to 0-based
              onPageSizeChange={(s) => store.changePageSize(s)}
            />
          )}
        </Observer>
      </div>

      {/* MOBILE FOOTER - FIXED FOR SERVER-SIDE PAGINATION */}
      <div className="block sm:hidden">
        <Observer>
          {() => (
            <DataTableFooterMobile
              currentPage={store.currentPage + 1} // Convert 0-based to 1-based for display
              pageSize={store.entriesPerPage}
              totalItems={store.totalElements} // ✅ Use totalElements from server
              onPageChange={(p) => store.changePageNumber(p - 1)} // Convert back to 0-based
              onPageSizeChange={(s) => store.changePageSize(s)}
            />
          )}
        </Observer>
      </div>

    </div>
  );
}