import { useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { ApptPaymentStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { patientNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar";
import { useAppointmentStore } from "./store";

export function AppointmentsTable() {
  const store = useAppointmentStore();
  const t = store.t;

  const columns = useMemo<ColumnDef<ApptListItem>[]>(
    () => [
      {
        id: "doctor",
        headerRenderFn: () => t("doctor_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => (
          <div className="flex items-center gap-2">
            <Avatar
              id={appt.apptId}
              name={`${appt.doctorFirstName} ${appt.doctorLastName}`}
              sizeClass="w-8 h-8"
              textSizeClass="text-sm"
            />
            <span>
              {appt.doctorFirstName} {appt.doctorLastName}
            </span>
          </div>
        ),
        width: { kind: "flex", weight: 1, min: 200 },
      },
      {
        id: "apptDate",
        headerRenderFn: () => t("appointment_date", { ns: patientNamespace }),
        cellRenderFn: (appt) => formatDate(appt.slotStartsAt),
        width: { kind: "flex", weight: 1, min: 160 },
      },
      {
        id: "startTime",
        headerRenderFn: () => t("appointment_time_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => formatTime(appt.slotStartsAt),
        width: { kind: "flex", weight: 1, min: 120 },
      },
              {
                  id: 'haveMedicalRecords',
                  headerRenderFn: () => t("list.columns.medical.records", { ns: patientNamespace }),
                  cellRenderFn: (appt) => (appt.haveMedicalRecords ? t("list.status.yes", { ns: patientNamespace }) : t("list.status.no", { ns: patientNamespace })),
                  width: { kind: 'flex', weight: 1, min: 160 },
              },
              {
                  id: 'reportsUploaded',
                  headerRenderFn: () => t("list.columns.reports.uploaded", { ns: patientNamespace }),
                  cellRenderFn: (appt) => (appt.reportsUploaded ? t("list.status.yes", { ns: patientNamespace }) : t("list.status.no", { ns: patientNamespace })),
                  width: { kind: 'flex', weight: 1, min: 160 },
              },
      {
        id: "status",
        headerRenderFn: () => t("appointment_status_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => <AppointmentStatusBadge status={appt.status} />,
        width: { kind: "flex", weight: 1, min: 120 },
      },
      {
        id: "paymentStatus",
        headerRenderFn: () => t("appointment_payment_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => (
          <ApptPaymentStatusBadge status={appt.paymentStatus} />
        ),
        width: { kind: "flex", weight: 1, min: 140 },
      },
      {
        id: "actions",
        headerRenderFn: () => t("actions_label", { ns: patientNamespace }),
        sticky: "right",
        width: { kind: "flex", weight: 1, min: 100 },
        cellRenderFn: (appt) => {
  const actions = [];

  // Allow upload report ONLY for confirmed appointments
  if (appt.status.isTentative|| appt.status.isConfirmed) {
    actions.push({
      label: t("upload_report_action", { ns: patientNamespace }),
      onClick: () => store.navigateToPatientUploadReportsRoute(appt.apptId),
    });
  }

  // View details is always allowed
  actions.push({
    label: t("view_details_action", { ns: patientNamespace }),
    onClick: () => store.navigateToAppointmentDetails(appt.apptId),
  });

  return <ActionCell actions={actions} />;
},

      },
    ],
    [t, store]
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
                isInit={() => store.apptsListState.isInit}
                isLoading={() => store.apptsListState.isLoading}
                isError={() => store.apptsListState.isError}
                isLoaded={() => store.apptsListState.isLoaded}
                getError={() => store.apptsListState.error}
                getData={() => store.apptsListState.value.content}
                errorRenderFn={(error) => {
                  const appError = toAppError(error);
                  return (
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{ onRetry: () => store.loadAppointments() }}
                    />
                  );
                }}
                emptyRenderFn={() => {
                  let description: string;
                  if (store.hasSearchOrFilters) {
                    description = t("appointments_no_results_description", { ns: patientNamespace });
                  } else {
                    description = t("appointments_no_data_description", { ns: patientNamespace });
                  }
                  return <DataTableEmpty description={description} />;
                }}
                onRowClick={(item) => store.navigateToAppointmentDetails(item.apptId)}
              />
            )}
          </Observer>
        </div>

        {/* MOBILE CARD VIEW */}
        <div className="block sm:hidden flex-1 overflow-hidden">
          <Observer>
            {() => {
              if (store.apptsListState.isLoading) {
                return (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-gray-500">Loading...</div>
                  </div>
                );
              }

              if (store.apptsListState.isError) {
                const appError = toAppError(store.apptsListState.error);
                return (
                  <div className="p-4">
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{ onRetry: () => store.loadAppointments() }}
                    />
                  </div>
                );
              }

              if (store.apptsListState.isLoaded) {
                const appointments = store.apptsListState.value.content;

                if (appointments.length === 0) {
                  let description: string;
                  if (store.hasSearchOrFilters) {
                    description = t("appointments_no_results_description", { ns: patientNamespace });
                  } else {
                    description = t("appointments_no_data_description", { ns: patientNamespace });
                  }
                  return (
                    <div className="flex items-center justify-center h-full">
                      <DataTableEmpty description={description} />
                    </div>
                  );
                }

                return (
                  <div className="h-full flex flex-col p-2 space-y-3 overflow-y-auto">
                    {appointments.map((appt) => (
                      <div
                        key={appt.apptId}
                        className="bg-white p-4 rounded-xl shadow-sm border"
                      >
                        {/* Top section with Doctor and Actions */}
                        <div className="flex items-center justify-between">
                          <div
                            className="flex items-center gap-2 cursor-pointer"
                            onClick={() => store.navigateToAppointmentDetails(appt.apptId)}
                          >
                            <Avatar
                              id={appt.apptId}
                              name={`${appt.doctorFirstName} ${appt.doctorLastName}`}
                              sizeClass="w-8 h-8"
                              textSizeClass="text-sm"
                            />
                            <span className="font-semibold text-lg">
                              {appt.doctorFirstName} {appt.doctorLastName}
                            </span>
                          </div>

                          {/* Action Menu */}
                          <ActionCell
  actions={[
    ...(appt.status.isTenative || appt.status.isConfirmed
      ? [
          {
            label: t("upload_report_action", { ns: patientNamespace }),
            onClick: () => store.navigateToPatientUploadReportsRoute(appt.apptId),
          },
        ]
      : []),
    {
      label: t("view_details_action", { ns: patientNamespace }),
      onClick: () => store.navigateToAppointmentDetails(appt.apptId),
    },
  ]}
/>

                        </div>

                        {/* Appointment Details */}
                        <div className="text-sm text-secondary mt-3 space-y-1">
                          <div>
                            <span className="font-medium">{t("date_label", { ns: patientNamespace })}</span>{" "}
                            : {formatDate(appt.slotStartsAt)}
                          </div>
                          <div>
                            <span className="font-medium">{t("time_label", { ns: patientNamespace })}</span>
                            : {formatTime(appt.slotStartsAt)}
                          </div>
                        
                       
                          <div>
                             <span className="font-medium">{t("list.columns.medical.records", { ns: patientNamespace })}</span>
                            : {appt.haveMedicalRecords ? t("list.status.yes", { ns: patientNamespace }) : t("list.status.no", { ns: patientNamespace })}
                          </div>
                          <div>
                            <span className="font-medium">{t("list.columns.reports.uploaded", { ns: patientNamespace })}</span>
                            : {appt.reportsUploaded ? t("list.status.yes", { ns: patientNamespace }) : t("list.status.no", { ns: patientNamespace })}
                          </div>
                         </div>
                        {/* Status Badges */}
                        <div className="flex gap-2 mt-3">
                          <AppointmentStatusBadge status={appt.status} />
                          <ApptPaymentStatusBadge
                            status={appt.paymentStatus}
                            variant="outline"
                            showIcon
                          />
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
              store.apptsListState.isLoaded ? (
                <DataTableFooter
                  currentPage={store.currentPage}
                  pageSize={store.pageSize}
                  totalItems={store.apptListStateValue.totalElements}
                  onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                  onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                />
              ) : null
            }
          </Observer>
        </div>

        {/* MOBILE FOOTER */}
        <div className="block sm:hidden">
          <Observer>
            {() =>
              store.apptsListState.isLoaded ? (
                <DataTableFooterMobile
                  currentPage={store.currentPage+1}
                  pageSize={store.pageSize}
                  totalItems={store.apptListStateValue.totalElements}
                  onPageChange={(pageNumber) => store.changePageNumber(pageNumber)}
                  onPageSizeChange={(pageSize) => store.changePageSize(pageSize)}
                />
              ) : null
            }
          </Observer>
        </div>

      </div>
    </AdminDataTableContainer>
  );
}