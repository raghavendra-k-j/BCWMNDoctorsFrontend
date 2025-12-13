// src/pages/upload-file/UploadFilePage.tsx 
import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";

import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";

import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/patient-containers/patient-page-title";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";

import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { Plus, FileText, Loader2, Edit, Trash2 } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";

import { formatDate, formatTime } from "@/core/utils/date-fmt";

import { UploadFileModal } from "./uploadfilemodal";
import { fetchPatientReportsByAppointment } from "@/domain/patients/reports_upload/services/services";
import { logger } from "@/core/utils/logger";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { useSessionStore } from "@/features/session/context";

function PageTitleItem({
  className,
  label,
  labelClassName,
  value,
  valueClassName,
}: {
  className?: string;
  label: React.ReactNode;
  labelClassName?: string;
  value: React.ReactNode;
  valueClassName?: string;
}) {
  return (
    <div className={cn("flex items-center gap-1 whitespace-nowrap", className)}>
      <span className={cn("text-sm text-secondary", labelClassName)}>{label}:</span>
      <span className={cn("text-base font-medium text-default", valueClassName)}>
        {value == null || value === "" ? "-" : value}
      </span>
    </div>
  );
}

const UploadFilePageInner: React.FC = observer(() => {
  const store = React.useContext(UploadFileContext)!;
  const { id } = useParams<{ id: string }>();
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<number | null>(null);

  // Load appointment and reports
  useEffect(() => {
    if (id) {
      const loadData = async () => {
        store.setLoading(true);

        try {
          const requestBody = {
            apptId: id,
            pageNumber: 0,
            pageSize: 1,
          };

          const apptResult = await getAppointmentById(requestBody);
          if (apptResult.isData()) {
            const response = apptResult.getData();
            const appt = response.content.length > 0 ? response.content[0] : null;
            store.setAppointment(appt);
          }

          const reportsRes = await fetchPatientReportsByAppointment(id);
          if (reportsRes.isData()) {
            store.loadReportsFromAPI(reportsRes.getData());
          } else {
            const err = reportsRes.getError();
            store.setGlobalError(err?.message || "Failed to load reports");
          }
        } catch (error) {
          console.error("Failed to load data:", error);
          store.setGlobalError("Failed to load reports");
        } finally {
          store.setLoading(false);
        }
      };

      loadData();
    }
  }, [id]);

  const handleOpenModal = () => {
    store.clearEditingReport();
    setIsModalOpen(true);
  };

  const handleEditReport = (row: typeof store.rows[0]) => {
    store.setEditingReport(row);
    setIsModalOpen(true);
  };

  const handleDeleteReport = (rowId: number) => {
    setReportToDelete(rowId);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteReport = async () => {
    if (!reportToDelete) return;

    const success = await store.removeRowFromServer(reportToDelete);

    if (success) {
      setDeleteDialogOpen(false);
      setReportToDelete(null);
    }
  };

  const handleReportSaved = async () => {
    if (id) {
      try {
        const reportsRes = await fetchPatientReportsByAppointment(id);
        if (reportsRes.isData()) {
          store.loadReportsFromAPI(reportsRes.getData());
        }
      } catch (error) {
        console.error("Failed to refresh reports:", error);
      }
    }
  };

  // Helper function to render file link
  const renderFileLink = (row: typeof store.rows[0]) => {
    const fileName = row.fileName || (row.files.length > 0 ? row.files[0].name : null);
    const fileUrl = row.reportUrl;
    
    if (!fileName) return null;

    if (fileUrl) {
      return (
        <a
          href={fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-blue-600 hover:underline"
        >
          <FileText className="h-4 w-4" />
          <span className="truncate max-w-[200px]">{fileName}</span>
        </a>
      );
    }

    return (
      <div className="flex items-center gap-2 text-sm text-gray-700">
        <FileText className="h-4 w-4 text-gray-400" />
        <span className="truncate max-w-[200px]">{fileName}</span>
      </div>
    );
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* Header */}
      <div className="bg-surface border-b border-default flex flex-col">
        <div className="hidden sm:flex items-center px-6 py-3 gap-2">
          <AdminPageCrumb title="Appointments" variant="inactive" to={PatientAppointmentsRoute} />

          <AdminPageCrumbSeparator />

          <AdminPageCrumb title="Upload Report" variant="active" />

          {store.appointment && (
            <>
              <AdminPageCrumbSeparator />

              <div className="flex items-center gap-3">
                <PageTitleItem
                  label="Doctor Name"
                  value={`${store.appointment.doctorFirstName} ${store.appointment.doctorLastName}`}
                />

                <span className="text-secondary">|</span>

                <PageTitleItem
                  label="Date"
                  value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(
                    store.appointment.slotStartsAt
                  )})`}
                />
              </div>
            </>
          )}
        </div>

        {/* Mobile Header */}
        <div className="sm:hidden">
          <div className="flex items-center px-4 py-3 gap-2 flex-wrap">
            <AdminPageCrumb title="Appointments" variant="inactive" to="/patient/appointments" />
            <AdminPageCrumbSeparator />
            <AdminPageCrumb title="Upload Report" variant="active" />
          </div>

          {store.appointment && (
            <div className="px-4 pb-3 pt-0">
              <div className="flex flex-col gap-2 pt-2 border-t border-default">
                <PageTitleItem
                  className="text-sm"
                  label="Doctor"
                  value={`${store.appointment.doctorFirstName} ${store.appointment.doctorLastName}`}
                  labelClassName="text-xs"
                  valueClassName="text-xs font-medium"
                />
                <div className="flex items-center gap-4">
                  <PageTitleItem
                    className="text-sm"
                    label="Date"
                    value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(
                      store.appointment.slotStartsAt
                    )})`}
                    labelClassName="text-xs"
                    valueClassName="text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Upload Section */}
      <div className="flex-1 overflow-auto p-3 md:p-6">
        <Card className="p-3 md:p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold">Uploaded Reports</h3>
            <Button onClick={handleOpenModal} className="flex items-center gap-2" disabled={store.isLoading}>
              <Plus className="h-4 w-4" /> Add Report
            </Button>
          </div>

          {store.globalError && (
            <p className="text-destructive text-sm mb-3">{store.globalError}</p>
          )}

          {/* Loading */}
          {store.isLoading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400 mb-3" />
              <p className="text-sm text-gray-500">Loading reports...</p>
            </div>
          ) : store.rows.length === 0 ? (
            <div className="flex flex-col items-center py-12 px-4">
              <div className="w-16 h-16 mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
              <h4 className="text-lg font-medium text-gray-900 mb-2">No reports uploaded</h4>
              <p className="text-sm text-gray-500 text-center mb-6">
                Upload medical reports, test results, or scans for this appointment
              </p>
              <Button onClick={handleOpenModal} className="flex items-center gap-2">
                <Plus className="h-4 w-4" /> Add Your First Report
              </Button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block">
                <div className="overflow-x-auto rounded-md border border-gray-200">
                  <table className="min-w-full border-collapse">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">#</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Report Type</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Date of Test</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Facility</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">File</th>
                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 bg-white">
                      {store.rows.map((row, index) => (
                        <tr key={row.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm text-gray-900">{index + 1}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{row.reportTypeLabel}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-500">{row.facilityName || "-"}</td>
                          <td className="px-4 py-3 text-sm">
                            {renderFileLink(row)}
                          </td>

                          <td className="px-4 py-3">
                            <ActionCell
                              actions={[
                                {
                                  label: "Edit",
                                  icon: Edit,
                                  onClick: () => handleEditReport(row)
                                },
                                {
                                  label: "Delete",
                                  icon: Trash2,
                                  onClick: () => handleDeleteReport(row.id),
                                  variant: "destructive"
                                }
                              ]}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card View */}
              <div className="md:hidden space-y-3">
                {store.rows.map((row, index) => (
                  <Card key={row.id} className="p-4 border border-gray-200">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <span className="font-semibold text-base text-gray-900">Report #{index + 1}</span>
                        <p className="text-sm font-medium text-gray-700">{row.reportTypeLabel}</p>
                      </div>

                      <ActionCell
                        actions={[
                          {
                            label: "Edit",
                            icon: Edit,
                            onClick: () => handleEditReport(row)
                          },
                          {
                            label: "Delete",
                            icon: Trash2,
                            onClick: () => handleDeleteReport(row.id),
                            variant: "destructive"
                          }
                        ]}
                        
                      />
                    </div>

                    <div className="space-y-2 text-sm">
                      {row.dateOfTest && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">Date:</span>
                          <span className="text-gray-900">{formatDate(row.dateOfTest)}</span>
                        </div>
                      )}

                      {row.facilityName && (
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">Facility:</span>
                          <span className="text-gray-900">{row.facilityName}</span>
                        </div>
                      )}

                      {(row.fileName || row.files.length > 0) && (
                        <div className="mt-2 pt-2 border-t border-gray-100">
                          {renderFileLink(row)}
                        </div>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </>
          )}
        </Card>
      </div>
    
      {/* Modal - CHANGED: Pass appointmentId prop */}
      <UploadFileModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSave={handleReportSaved}
        appointmentId={id!}
        patientId={patientId}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Report"
        description="Are you sure you want to delete this report? This action cannot be undone."
        onConfirm={confirmDeleteReport}
      />
    </div>
  );
});

const UploadFilePage: React.FC = () => {
  const storeRef = React.useRef<UploadFileStore | null>(null);
  if (!storeRef.current) storeRef.current = new UploadFileStore();
  const params = useParams<{ id: string }>();
  const sessionStore = useSessionStore()
  const patientId = sessionStore.patientUser.id.toString()
  const appointmentId = params.id;
  logger.info(`UploadFilePage rendered for appointmentId: ${appointmentId}`);

  useEffect(() => {
    const apptDetails = getApptDetails(appointmentId!);
    apptDetails.then((appt) => {
      logger.info(`Fetched appointment details for id ${appointmentId}: ${JSON.stringify(appt)}`);
    }).catch((error) => {
      logger.error(`Failed to fetch appointment details for id ${appointmentId}: ${error}`);
    });
  }, [appointmentId]);

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;