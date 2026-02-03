import { useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { toAppError } from "@/core/error/app-error-factory";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import type { ApptListItem } from "@/domain/patients/appointments/models/appointszod";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { ApptPaymentStatusBadge } from "@/features/shared/components/badges/appt-payment-status-badge";
import { AppointmentStatusBadge } from "@/features/shared/components/badges/appt-status-badge";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef
} from "@/features/shared/components/datatable";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import {
  DataTableEmpty,
  DataTableError
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { ReportsStatusBadge } from "@/features/shared/components/badges/reports-status-badge";
import { apptMgmtNamespace, patientNamespace } from "@/i18n/namespaces";
import { Avatar } from "@/ui/components/avatar";
import { Button } from "@/ui/components/button";
import { useAppointmentStore } from "./store";

/* ========================================================================
   #region Main Component
======================================================================== */

export function AppointmentsTable() {
  return (
    <>
      <AppointmentsMobileView />
      <AppointmentsDesktopTable />
    </>
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Desktop Components
======================================================================== */

function AppointmentsDesktopTable() {
  const store = useAppointmentStore();
  const columns = useAppointmentsColumns();

  return (
    <AdminDataTableContainer>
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
              onRowClick={(item) =>
                store.navigateToAppointmentDetails(item.apptId)
              }
              errorRenderFn={(error) => (
                <DataTableError
                  {...toAppError(error)}
                  retryOptions={{ onRetry: store.loadAppointments }}
                />
              )}
              emptyRenderFn={() => (
                <DataTableEmpty
                  description={
                    store.hasSearchOrFilters
                      ? store.t("appointments_no_results_description", {
                          ns: patientNamespace
                        })
                      : store.t("appointments_no_data_description", {
                          ns: patientNamespace
                        })
                  }
                />
              )}
            />
          )}
        </Observer>

        <AppointmentsDesktopFooter />
      </div>
    </AdminDataTableContainer>
  );
}

function AppointmentsDesktopFooter() {
  const store = useAppointmentStore();

  return (
    <Observer>
      {() =>
        store.apptsListState.isLoaded ? (
          <DataTableFooter
            currentPage={store.currentPage}
            pageSize={store.pageSize}
            totalItems={store.apptListStateValue.totalElements}
            onPageChange={store.changePageNumber}
            onPageSizeChange={store.changePageSize}
          />
        ) : null
      }
    </Observer>
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Desktop Columns
======================================================================== */

function useAppointmentsColumns() {
  const store = useAppointmentStore();
  const t = store.t;

  return useMemo<ColumnDef<ApptListItem>[]>(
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
        )
      },
      {
        id: "apptDate",
        headerRenderFn: () => t("appointment_date", { ns: patientNamespace }),
        cellRenderFn: (appt) => (
          <div className="flex flex-col">
            <span>{formatDate(appt.slotStartsAt)}</span>
            <span className="text-secondary text-sm">
              {formatTime(appt.slotStartsAt)}
            </span>
          </div>
        )
      },
      {
        id: "reports",
        headerRenderFn: () =>
          t("apptListTable.reports", { ns: apptMgmtNamespace }),
        cellRenderFn: (appt) => (
          <ReportsStatusBadge
            reportsUploaded={appt.reportsUploaded}
            hasRecordsToUpload={appt.hasRecordsToUpload}
          />
        )
      },
      {
        id: "status",
        headerRenderFn: () =>
          t("appointment_status_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => (
          <AppointmentStatusBadge status={appt.status} />
        )
      },
      {
        id: "paymentStatus",
        headerRenderFn: () =>
          t("appointment_payment_label", { ns: patientNamespace }),
        cellRenderFn: (appt) => (
          <ApptPaymentStatusBadge status={appt.paymentStatus} />
        )
      },
      {
        id: "actions",
        headerRenderFn: () => t("actions_label", { ns: patientNamespace }),
        sticky: "right",
        cellRenderFn: (appt) => (
          <ActionCell
            actions={[
              ...(appt.status.isConfirmed
                ? [
                    {
                      label: t("upload_report_action", {
                        ns: patientNamespace
                      }),
                      onClick: () =>
                        store.navigateToPatientUploadReportsRoute(appt.apptId)
                    }
                  ]
                : []),
              {
                label: t("view_details_action", { ns: patientNamespace }),
                onClick: () =>
                  store.navigateToAppointmentDetails(appt.apptId)
              }
            ]}
          />
        )
      }
    ],
    [store, t]
  );
}

/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Mobile Components
======================================================================== */

function AppointmentsMobileView() {
  const store = useAppointmentStore();
  const t = store.t;

  return (
    <div className="block sm:hidden min-h-[100dvh] flex flex-col">
      {/* Scrollable content */}
      <div className="flex-1 min-h-0 overflow-y-auto pb-24">
        <Observer>
          {() => {
            if (store.apptsListState.isLoading) {
              return <CenteredText text="Loading..." />;
            }

            if (store.apptsListState.isError) {
              return (
                <DataTableError
                  {...toAppError(store.apptsListState.error)}
                  retryOptions={{ onRetry: store.loadAppointments }}
                />
              );
            }

            if (store.apptsListState.isLoaded) {
              const appts = store.apptsListState.value.content;

              if (!appts.length) {
                return (
                  <DataTableEmpty
                    description={
                      store.hasSearchOrFilters
                        ? t("appointments_no_results_description", {
                            ns: patientNamespace
                          })
                        : t("appointments_no_data_description", {
                            ns: patientNamespace
                          })
                    }
                  />
                );
              }

              return (
                <div className="p-2 space-y-3">
                  {appts.map((appt) => (
                    <AppointmentMobileCard
                      key={appt.apptId}
                      appt={appt}
                    />
                  ))}
                </div>
              );
            }

            return null;
          }}
        </Observer>
      </div>

      {/* Sticky footer */}
      <AppointmentsMobileFooter />
    </div>
  );
}

function AppointmentMobileCard({ appt }: { appt: ApptListItem }) {
  const store = useAppointmentStore();
  const t = store.t;

  return (
    <div
      onClick={() => store.navigateToAppointmentDetails(appt.apptId)}
      className="bg-white p-4 rounded-xl shadow-sm border-default cursor-pointer"
    >
      <div className="flex items-center gap-2">
        <Avatar
          id={appt.apptId}
          name={`${appt.doctorFirstName} ${appt.doctorLastName}`}
          sizeClass="w-8 h-8"
        />
        <span className="font-semibold">
          {appt.doctorFirstName} {appt.doctorLastName}
        </span>
      </div>

      <div className="mt-3 flex gap-2">
        <ApptPaymentStatusBadge status={appt.paymentStatus} />
        <AppointmentStatusBadge status={appt.status} />
      </div>
      
      {/* Appointment Details */}
                        <div className="text-sm text-secondary mt-3 space-y-2">
                          <div>
                            <span className="font-medium">{t("date_label", { ns: patientNamespace })}</span>{" "}
                            : {formatDate(appt.slotStartsAt)} ({formatTime(appt.slotStartsAt)})
                          </div>
                         
                                                    <div className="flex items-center gap-2">
                            <span className="font-medium">{t("apptListTable.reports", { ns: apptMgmtNamespace })}</span>
                            : <ReportsStatusBadge
                              reportsUploaded={appt.reportsUploaded}
                              hasRecordsToUpload={appt.hasRecordsToUpload}
                            />
                          </div>
                          </div>

      <div className="mt-4 flex gap-2">
        {appt.status.isConfirmed && (
          <Button
            variant="secondary"
            className="flex-1"
            onClick={(e) => {
              e.stopPropagation();
              store.navigateToPatientUploadReportsRoute(appt.apptId);
            }}
          >
            {t("upload_report_action", { ns: patientNamespace })}
          </Button>
        )}

        <Button variant="primary-soft" className="flex-1">
          {t("view_details_action", { ns: patientNamespace })}
        </Button>
      </div>
    </div>
  );
}

function AppointmentsMobileFooter() {
  const store = useAppointmentStore();

  return (
    <Observer>
      {() =>
        store.apptsListState.isLoaded ? (
          <div className="sticky bottom-0 bg-white border-t z-10">
            <DataTableFooterMobile
              currentPage={store.currentPage + 1}
              pageSize={store.pageSize}
              totalItems={store.apptListStateValue.totalElements}
              onPageChange={store.changePageNumber}
              onPageSizeChange={store.changePageSize}
            />
          </div>
        ) : null
      }
    </Observer>
  );
}


/* ========================================================================
   #endregion
======================================================================== */

/* ========================================================================
   #region Helpers
======================================================================== */

function CenteredText({ text }: { text: string }) {
  return (
    <div className="flex items-center justify-center h-full text-gray-500">
      {text}
    </div>
  );
}

/* ========================================================================
   #endregion
======================================================================== */
