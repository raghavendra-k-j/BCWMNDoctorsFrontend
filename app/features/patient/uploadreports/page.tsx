// src/pages/upload-file/UploadFilePage.tsx
import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";

import { UploadFileStore } from "./store";
import { UploadFileContext } from "./context";

import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/ui/components/breadcrumb";

import { Button } from "@/ui/components/button/button";
import { Card } from "@/ui/components/card";
import { UploadCloud, Plus } from "lucide-react";

import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/ui/components/select";

import { getAllAppointments } from "@/domain/patients/appointments/services/appointment_service";
import {
  buildReportUploadPayload,
  uploadReports,
} from "@/domain/patients/reports_upload/services/services";
import { file } from "zod";
import { toast } from "@/ui/components/toast";

const UploadFilePageInner: React.FC = observer(() => {
  const store = React.useContext(UploadFileContext)!;
  const { id } = useParams<{ id: string }>();

  // Load appointment once
  useEffect(() => {
    if (id) {
      getAllAppointments().then((data) => {
        const appt = data.find((a) => a.id === Number(id)) || null;
        store.setAppointment(appt);
      });
    }
  }, [id]);

  const handleUploadClick = async () => {
    if (!store.validateAllRows()) return;

    if (!store.appointment) {
      store.setGlobalError("Appointment details missing.");
      return;
    }

    const payload = buildReportUploadPayload(store.appointment.id, store.rows);
    const result = await uploadReports(payload);

    if (result.status === "success") {
      alert(result.message);
    } else {
      store.setGlobalError(result.message);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gray-50">
      {/* Breadcrumb */}
      <Breadcrumb className="p-4">
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/patient/appointments">
              Appointments
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Upload Report</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Appointment Info */}
      {store.appointment && (
        <div className="p-4">
          <Card className="p-4">
            <div className="flex flex-wrap gap-6 text-tertiary">
              <p><strong>Doctor:</strong> {store.appointment.doctor}</p>
              <p><strong>Date:</strong> {store.appointment.date}</p>
              <p><strong>Time:</strong> {store.appointment.time}</p>
            </div>
          </Card>
        </div>
      )}

      {/* Upload Table */}
      <div className="p-6">
        <Card className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-semibold">Report Upload Table</h3>
            <Button onClick={handleUploadClick} className="flex items-center gap-2">
              <UploadCloud className="h-4 w-4" /> Upload All
            </Button>
          </div>

          {store.globalError && (
            <p className="text-destructive text-sm mb-3">{store.globalError}</p>
          )}

          <div className="max-h-[180px] overflow-y-auto rounded-md">
            <table className="min-w-full border-collapse">
              <thead className="bg-gray-100 sticky top-0 z-10">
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
                        <div className="mt-1 text-red-500 text-sm">
                          {store.reportTypeErrors[row.id].map((err, i) => (
                            <p key={i}> {err}</p>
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
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          if(files.length === 0) return;
                          if(files[0].size > 500) {
                            toast.error("File size exceeds limit");
                            return;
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
                        <div className="mt-2 text-red-500 text-sm space-y-1">
                          {store.fileErrors[row.id].map((err, i) => (
                            <p key={i}> {err}</p>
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
                              className="flex items-center justify-between bg-gray-100 px-2 py-1 rounded"
                            >
                              <span className="text-sm">{file.name}</span>
                              <button
                                className="text-red-500 text-xs"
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
                        <span className="text-gray-400 text-sm">No files</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Add Row */}
          <div className="mt-4">
            <Button onClick={() => store.safeAddRow()} className="flex items-center gap-2">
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
