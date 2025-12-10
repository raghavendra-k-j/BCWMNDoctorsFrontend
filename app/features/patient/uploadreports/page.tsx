// src/pages/upload-file/UploadFilePage.tsx 
import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";

import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";
import { PatientAppointmentsRoute } from "@/features/shared/routes/patient-routes";

import { AdminPageCrumb, AdminPageCrumbSeparator } from "@/features/shared/components/patient-containers/patient-page-title";

import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { UploadCloud, Plus, Trash2 } from "lucide-react";

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/ui/components/select";
import { cn } from "@/ui/utils/cn";
import { getAppointmentById } from "@/domain/patients/appointments/services/appointment_service";
import {
  buildReportUploadPayload,
  uploadReports,
} from "@/domain/patients/reports_upload/services/services";

import { toast } from "@/ui/components/toast";
import { formatDate, formatTime } from "@/core/utils/date-fmt";

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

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

  // Load appointment - FIXED: Use getAppointmentById which returns the correct structure
  // Load appointment - FIXED: Pass apptId in the request body
useEffect(() => {
  if (id) {
    // Create a request body that filters by the specific appointment ID
    const requestBody = {
      apptId: id,  // Add this to filter by specific appointment
      pageNumber: 0,
      pageSize: 1,  // We only need 1 result
    };
    
    getAppointmentById(requestBody).then((result) => {
      if (result.isData()) {
        const response = result.getData();
        // The response is ApptListResponse with content array
        const appt = response.content.length > 0 ? response.content[0] : null;
        store.setAppointment(appt);
      }
    });
  }
}, [id]);

  const handleUploadClick = async () => {
    if (!store.validateAllRows()) return;

    if (!store.appointment) {
      store.setGlobalError("Appointment details missing.");
      return;
    }

    const payload = buildReportUploadPayload(Number(store.appointment.apptId), store.rows);
    const result = await uploadReports(payload);

    if (result.status === "success") {
      alert(result.message);
    } else {
      store.setGlobalError(result.message);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* Admin Page Crumb Header */}
      <div className="bg-surface border-b border-default flex flex-col">
        {/* Desktop view */}
        <div className="hidden sm:flex items-center px-6 py-3 gap-2">
          <AdminPageCrumb
            title="Appointments"
            variant="inactive"
            to={PatientAppointmentsRoute}
          />

          <AdminPageCrumbSeparator />

          <AdminPageCrumb
            title="Upload Report"
            variant="active"
          />

          {/* Show Appointment Info - FIXED: Use correct property names */}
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
                  value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(store.appointment.slotStartsAt)})`}
                />
              </div>
            </>
          )}
        </div>

        {/* Mobile view */}
        <div className="sm:hidden">
          <div className="flex items-center px-4 py-3 gap-2 flex-wrap">
            <AdminPageCrumb
              title="Appointments"
              variant="inactive"
              to="/patient/appointments"
            />

            <AdminPageCrumbSeparator />

            <AdminPageCrumb
              title="Upload Report"
              variant="active"
            />
          </div>

          {/* Appointment Details - FIXED: Use correct property names */}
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
                    value={`${formatDate(store.appointment.slotStartsAt)} (${formatTime(store.appointment.slotStartsAt)})`}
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
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-lg font-semibold">Report Upload</h3>
            <Button 
              onClick={handleUploadClick} 
              className="flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <UploadCloud className="h-4 w-4" /> Upload All
            </Button>
          </div>

          {store.globalError && (
            <p className="text-destructive text-sm mb-3">{store.globalError}</p>
          )}

          {/* Desktop Table View */}
          <div className="hidden md:block">
            <div className="max-h-[180px] overflow-y-auto rounded-md">
              <table className="min-w-full border-collapse">
                <thead className="bg-border-tertiary sticky top-0 z-10">
                  <tr>
                    <th className="px-3 py-2 text-left">#</th>
                    <th className="px-3 py-2 text-left">Report Type</th>
                    <th className="px-3 py-2 text-left">Upload File(s)</th>
                    <th className="px-3 py-2 text-left">Files</th>
                  </tr>
                </thead>

                <tbody>
                  {store.rows.map((row, index) => (
                    <tr key={row.id}>
                      <td className="px-3 py-2">{index + 1}</td>

                      {/* Report Type */}
                      <td className="px-3 py-2">
                        <Select
                          value={row.reportType}
                          onValueChange={(value) => {
                            store.setReportType(row.id, value);
                            store.validateRow(row.id);
                          }}
                        >
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="test">Test Report</SelectItem>
                            <SelectItem value="scan">Scan Report</SelectItem>
                          </SelectContent>
                        </Select>

                        {store.reportTypeErrors[row.id]?.length > 0 && (
                          <div className="mt-1 text-destructive text-sm">
                            {store.reportTypeErrors[row.id].map((err, i) => (
                              <p key={i}>{err}</p>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* File Upload */}
                      <td className="px-3 py-2">
                        <input
                          id={`file-input-${row.id}`}
                          type="file"
                          multiple
                          accept="application/pdf"
                          className="hidden"
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            if (files.length === 0) return;

                            for (const f of files) {
                              if (f.type !== "application/pdf") {
                                toast.error("Only PDF files are allowed.");
                                return;
                              }
                              if (f.size === 0) {
                                toast.error("File is empty.");
                                return;
                              }
                              if (f.size > MAX_FILE_SIZE) {
                                toast.error("File size exceeds 50 MB.");
                                return;
                              }
                            }

                            store.addFilesToRow(row.id, files);
                            store.validateRow(row.id);
                          }}
                        />

                        <Button
                          variant="outline"
                          onClick={() =>
                            document.getElementById(`file-input-${row.id}`)?.click()
                          }
                          className="flex items-center gap-2"
                        >
                          <UploadCloud className="h-4 w-4" /> Add Files
                        </Button>

                        {store.fileErrors[row.id]?.length > 0 && (
                          <div className="mt-2 text-destructive text-sm space-y-1">
                            {store.fileErrors[row.id].map((err, i) => (
                              <p key={i}>{err}</p>
                            ))}
                          </div>
                        )}
                      </td>

                      {/* File List */}
                      <td className="px-3 py-2">
                        {row.files.length ? (
                          <ul className="space-y-1">
                            {row.files.map((file, i) => (
                              <li
                                key={i}
                                className="flex items-center justify-between bg-border-tertiary px-2 py-1 rounded"
                              >
                                <span className="text-sm">{file.name}</span>
                                <button
                                  className="text-destructive text-xs"
                                  onClick={() => {
                                    store.removeFileFromRow(row.id, i);
                                    store.validateRow(row.id);
                                  }}
                                >
                                  Remove
                                </button>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-border-tertiary text-sm">No files</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card View */}
          <div className="md:hidden max-h-[400px] overflow-y-auto space-y-4 pr-2">
            {store.rows.map((row, index) => (
              <Card key={row.id} className="p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-base">Report #{index + 1}</span>
                </div>

                {/* Report Type */}
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-1">Report Type</label>
                  <Select
                    value={row.reportType}
                    onValueChange={(value) => {
                      store.setReportType(row.id, value);
                      store.validateRow(row.id);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="test">Test Report</SelectItem>
                      <SelectItem value="scan">Scan Report</SelectItem>
                    </SelectContent>
                  </Select>

                  {store.reportTypeErrors[row.id]?.length > 0 && (
                    <div className="mt-1 text-destructive text-sm">
                      {store.reportTypeErrors[row.id].map((err, i) => (
                        <p key={i}>{err}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* File Upload */}
                <div className="mb-3">
                  <label className="block text-sm font-medium mb-1">Upload Files</label>
                  <input
                    id={`file-input-mobile-${row.id}`}
                    type="file"
                    multiple
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length === 0) return;

                      for (const f of files) {
                        if (f.type !== "application/pdf") {
                          toast.error("Only PDF files are allowed.");
                          return;
                        }
                        if (f.size === 0) {
                          toast.error("File is empty.");
                          return;
                        }
                        if (f.size > MAX_FILE_SIZE) {
                          toast.error("File exceeds 50 MB.");
                          return;
                        }
                      }

                      store.addFilesToRow(row.id, files);
                      store.validateRow(row.id);
                    }}
                  />

                  <Button
                    variant="outline"
                    onClick={() =>
                      document.getElementById(`file-input-mobile-${row.id}`)?.click()
                    }
                    className="flex items-center justify-center gap-2 w-full"
                  >
                    <UploadCloud className="h-4 w-4" /> Add Files
                  </Button>

                  {store.fileErrors[row.id]?.length > 0 && (
                    <div className="mt-2 text-destructive text-sm space-y-1">
                      {store.fileErrors[row.id].map((err, i) => (
                        <p key={i}>{err}</p>
                      ))}
                    </div>
                  )}
                </div>

                {/* File list */}
                <div>
                  <label className="block text-sm font-medium mb-1">Uploaded Files</label>
                  {row.files.length ? (
                    <ul className="space-y-2">
                      {row.files.map((file, i) => (
                        <li
                          key={i}
                          className="flex items-center justify-between bg-gray-100 px-3 py-2 rounded"
                        >
                          <span className="text-sm truncate flex-1">{file.name}</span>
                          <button
                            className="text-destructive text-xs ml-2 flex-shrink-0"
                            onClick={() => {
                              store.removeFileFromRow(row.id, i);
                              store.validateRow(row.id);
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-gray-400 text-sm">No files uploaded</span>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {/* Add Row */}
          <div className="mt-4">
            <Button 
              onClick={() => store.safeAddRow()} 
              className="flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <Plus className="h-4 w-4" /> Add Row
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
});

const UploadFilePage: React.FC = () => {
  const storeRef = React.useRef<UploadFileStore | null>(null);

  if (!storeRef.current) storeRef.current = new UploadFileStore();

  return (
    <UploadFileContext.Provider value={storeRef.current}>
      <UploadFilePageInner />
    </UploadFileContext.Provider>
  );
};

export default UploadFilePage;