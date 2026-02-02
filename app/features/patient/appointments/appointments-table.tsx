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
import { ReportsStatusBadge } from "@/features/shared/components/badges/reports-status-badge";
import { apptMgmtNamespace, patientNamespace } from "@/i18n/namespaces";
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
        cellRenderFn: (appt) => (
          <div className="flex flex-col">
            <span>{formatDate(appt.slotStartsAt)}</span>
            <span className="text-secondary text-sm">{formatTime(appt.slotStartsAt)}</span>
          </div>
        ),
        width: { kind: "flex", weight: 1, min: 160 },
      },
      {
        id: 'reports',
        headerRenderFn: () => t("apptListTable.reports", { ns: apptMgmtNamespace }),
        cellRenderFn: (appt) => (
          <ReportsStatusBadge
            reportsUploaded={appt.reportsUploaded}
            hasRecordsToUpload={appt.hasRecordsToUpload}
          />
        ),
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
          if (appt.status.isConfirmed) {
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
                        onClick={() => store.navigateToAppointmentDetails(appt.apptId)}
                        className="bg-white p-4 rounded-xl shadow-sm border-default cursor-pointer hover:shadow-md transition-shadow"
                      >
                        {/* Top section with Doctor */}
                        <div className="flex items-center gap-2">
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

                        {/* Status Badges - Moved to top */}
                        <div className="flex gap-2 mt-3">
                          <ApptPaymentStatusBadge
                            status={appt.paymentStatus}
                            variant="outline"
                            showIcon
                          />
                          <AppointmentStatusBadge status={appt.status} />
                        </div>

                        {/* Appointment Details */}
                        <div className="text-sm text-secondary mt-3 space-y-2">
                          <div>
                            <span className="font-medium">{t("date_label", { ns: patientNamespace })}</span>{" "}
                            : {formatDate(appt.slotStartsAt)} ({formatTime(appt.slotStartsAt)})
                          </div>
                          

                          {/* Reports Status Badge */}
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{t("apptListTable.reports", { ns: apptMgmtNamespace })}</span>
                            : <ReportsStatusBadge
                              reportsUploaded={appt.reportsUploaded}
                              hasRecordsToUpload={appt.hasRecordsToUpload}
                            />
                          </div>
                        </div>

                        {/* Action Buttons - Moved outside */}
                        <div className="flex gap-2 mt-4">
                          {appt.status.isConfirmed && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                store.navigateToPatientUploadReportsRoute(appt.apptId);
                              }}
                              className="flex-1 px-3 py-2 text-sm font-medium text-primary border border-primary rounded-lg hover:bg-primary/5 transition-colors"
                            >
                              {t("upload_report_action", { ns: patientNamespace })}
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              store.navigateToAppointmentDetails(appt.apptId);
                            }}
                            className="flex-1 px-3 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary/90 transition-colors"
                          >
                            {t("view_details_action", { ns: patientNamespace })}
                          </button>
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
                  currentPage={store.currentPage + 1}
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