import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";

import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";

import {
  AdminPageCrumb,
  AdminPageCrumbSeparator,
} from "@/features/shared/components/patient-containers/patient-page-title";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog/delete-confirmation-dialog";

import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { Plus, FileText, Loader2, Edit, Trash2 } from "lucide-react";
import { cn } from "@/ui/utils/cn";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";

import { formatDate } from "@/core/utils/date-fmt";
import { UploadFileModal } from "./uploadfilemodal";
import { fetchPatientReportsByAppointment } from "@/domain/patients/reports_upload/services/services";
import { getApptDetails } from "@/domain/appt/services/apptmgmt-service";
import { useSessionStore } from "@/features/session/context";

/** SAME ENDPOINT USED IN LAB RECORDS */
import { viewLabReport } from "@/domain/patients/labrecords/services/lab_record_service";

/* ------------------------------------------------------------------ */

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
      <span className={cn("text-sm text-secondary", labelClassName)}>
        {label}:
      </span>
      <span className={cn("text-base font-medium text-default", valueClassName)}>
        {value == null || value === "" ? "-" : value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* ------------------------ MOBILE CARD ------------------------------ */

function MobileReportCard({
  row,
  index,
  onEdit,
  onDelete,
  onOpenFile,
}: {
  row: any;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  onOpenFile: () => void;
}) {
  const fileName =
    row.fileName || (row.files?.length > 0 ? row.files[0].name : null);

  return (
    <div className="bg-white rounded-xl border shadow-sm p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="font-semibold text-base">
          #{index + 1} 
        </div>

        <ActionCell
          actions={[
            {
              label: "Edit",
              icon: Edit,
              onClick: onEdit,
            },
            {
              label: "Delete",
              icon: Trash2,
              variant: "destructive",
              onClick: onDelete,
            },
          ]}
        />
      </div>

      {/* Details */}
      <div className="text-sm text-gray-600 space-y-1">
        <div>
          <span className="font-medium">Report Type:</span>{" "}
          {row.reportTypeLabel}
        </div>
        <div>
          <span className="font-medium">Test Date:</span>{" "}
          {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
        </div>
        <div>
          <span className="font-medium">Facility:</span>{" "}
          {row.facilityName || "-"}
        </div>
      </div>

      {/* File */}
      {fileName && row.id && (
        <button
          onClick={onOpenFile}
          className="flex items-center gap-2 text-blue-600 hover:underline text-sm"
        >
          <FileText className="h-4 w-4" />
          <span className="truncate">{fileName}</span>
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const UploadFilePageInner: React.FC = observer(() => {
  const store = React.useContext(UploadFileContext)!;
  const { id } = useParams<{ id: string }>();
  const sessionStore = useSessionStore();
  const patientId = sessionStore.patientUser.id.toString();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [reportToDelete, setReportToDelete] = useState<number | null>(null);

  const openReport = async (reportId: number) => {
    try {
      const blob = await viewLabReport(reportId);
      const fileUrl = URL.createObjectURL(blob);
      window.open(fileUrl, "_blank");
      setTimeout(() => URL.revokeObjectURL(fileUrl), 10000);
    } catch (error) {
      console.error("Failed to open report", error);
    }
  };

  useEffect(() => {
    if (!id) return;

    const loadData = async () => {
      store.setLoading(true);
      try {
        const apptRes = await getAppointmentById({
          apptId: id,
          pageNumber: 0,
          pageSize: 1,
        });

        if (apptRes.isData()) {
          store.setAppointment(apptRes.getData().content[0] ?? null);
        }

        const reportsRes = await fetchPatientReportsByAppointment(id);
        if (reportsRes.isData()) {
          store.loadReportsFromAPI(reportsRes.getData());
        } else {
          store.setGlobalError("Failed to load reports");
        }
      } catch {
        store.setGlobalError("Failed to load reports");
      } finally {
        store.setLoading(false);
      }
    };

    loadData();
  }, [id, store]);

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
    if (!id) return;
    const reportsRes = await fetchPatientReportsByAppointment(id);
    if (reportsRes.isData()) {
      store.loadReportsFromAPI(reportsRes.getData());
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* Breadcrumb */}
      <div className="bg-surface border-b border-default">
        <div className="hidden sm:flex items-center px-6 py-3 gap-2">
          <AdminPageCrumb
            title="Appointments"
            variant="inactive"
            to={PatientAppointmentsRoute}
          />
          <AdminPageCrumbSeparator />
          <AdminPageCrumb title="Upload Report" variant="active" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-3 md:p-6">
        <Card className="p-3 md:p-4">
          <div className="flex justify-between mb-4">
            <h3 className="text-lg font-semibold">Uploaded Reports</h3>
            <Button onClick={handleOpenModal}>
              <Plus className="h-4 w-4 mr-2" />
              Add Report
            </Button>
          </div>

          {store.isLoading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-6 w-6 animate-spin" />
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
          ) :(
            <>
              {/* ================= DESKTOP TABLE ================= */}
              <div className="hidden sm:block">
                <table className="w-full border border-gray-200">
                  <tbody className="divide-y divide-gray-200">
                    {store.rows.map((row, i) => (
                      <tr key={row.id}>
                        <td className="p-2">{i + 1}</td>
                        <td className="p-2">{row.reportTypeLabel}</td>
                        <td className="p-2">
                          {row.dateOfTest ? formatDate(row.dateOfTest) : "-"}
                        </td>
                        <td className="p-2">{row.facilityName || "-"}</td>
                        <td className="p-2">
                          <button
                            onClick={() => openReport(row.id)}
                            className="flex items-center gap-2 text-blue-600 hover:underline"
                          >
                            <FileText className="h-4 w-4" />
                            {row.reportOriginalName}
                          </button>
                        </td>
                        <td className="p-2">
                          <ActionCell
                            actions={[
                              {
                                label: "Edit",
                                icon: Edit,
                                onClick: () => handleEditReport(row),
                              },
                              {
                                label: "Delete",
                                icon: Trash2,
                                variant: "destructive",
                                onClick: () => handleDeleteReport(row.id),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* ================= MOBILE VIEW ================= */}
              <div className="block sm:hidden space-y-3">
                {store.rows.map((row, i) => (
                  <MobileReportCard
                    key={row.id}
                    row={row}
                    index={i}
                    onEdit={() => handleEditReport(row)}
                    onDelete={() => handleDeleteReport(row.id)}
                    onOpenFile={() => openReport(row.id)}
                  />
                ))}
              </div>
            </>
          )}
        </Card>
      </div>

      {/* Modals */}
      <UploadFileModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        onSave={handleReportSaved}
        appointmentId={id!}
        patientId={patientId}
      />

      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title="Delete Report"
        description="Are you sure you want to delete this report?"
        onConfirm={confirmDeleteReport}
      />
    </div>
  );
});

/* ------------------------------------------------------------------ */

const UploadFilePage: React.FC = () => {
  const storeRef = React.useRef<UploadFileStore | null>(null);
  if (!storeRef.current) storeRef.current = new UploadFileStore();

  const { id } = useParams<{ id: string }>();

  useEffect(() => {
    if (!id) return;
    getApptDetails(id).catch(() => {});
  }, [id]);

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;
