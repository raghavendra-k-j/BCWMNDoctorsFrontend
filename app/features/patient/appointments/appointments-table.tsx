"use client";

import { useState, useMemo } from "react";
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
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { UploadCloud } from "lucide-react";
import DialogBox from "@/ui/components/dialog_box/DialogBox";

// Shared UI components
import { Label } from "@/ui/components/label";
import { Input } from "@/ui/components/input";
import { Button } from "@/ui/components/button";

// Radix Select imports
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/ui/components/select";

export function AppointmentsTable() {
  return <AppointmentsTableInner />;
}

function AppointmentsTableInner() {
  const store = useAppointmentStore();
  const [preview, setPreview] = useState<Appointment | null>(null);

  // Dialog state
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentAppointment, setCurrentAppointment] =
    useState<Appointment | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleUploadClick = (appointment: Appointment) => {
    setCurrentAppointment(appointment);
    setIsDialogOpen(true);
  };

// Inside AppointmentsTableInner component
const handleConfirmUpload = async () => {
  if (!selectedReportType || !selectedFile) {
    alert("Please select a report type and file before uploading.");
    return;
  }

  setIsUploading(true);
  try {
    if (currentAppointment) {
      // ✅ Use the store method
      await store.uploadReport(
        currentAppointment.id,
        selectedReportType,
        selectedFile
      );
    }
  } finally {
    setIsUploading(false);
    setIsDialogOpen(false);
    setSelectedReportType("");
    setSelectedFile(null);
  }
};


  const columns = useMemo<ColumnDef<Appointment>[]>(
    () => [
      {
        id: "doctor",
        headerRenderFn: () => "Doctor",
        cellRenderFn: (a) => a.doctor,
        width: { kind: "fixed", value: 200, min: 160 },
      },
      {
        id: "visitType",
        headerRenderFn: () => "Visit Type",
        cellRenderFn: (a) => a.visitType,
        width: { kind: "fixed", value: 180, min: 140 },
      },
      {
        id: "date",
        headerRenderFn: () => "Date",
        cellRenderFn: (a) => formatDate(new Date(a.date)),
        width: { kind: "fixed", value: 140, min: 120 },
      },
      {
        id: "time",
        headerRenderFn: () => "Time",
        cellRenderFn: (a) => a.time,
        width: { kind: "fixed", value: 150, min: 200 },
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (a) => (
          <Badge
            variant={a.status === "Confirmed" ? "default" : "secondary"}
          >
            {a.status}
          </Badge>
        ),
        width: { kind: "fixed", value: 130, min: 100 },
      },
      {
        id: "paymentStatus",
        headerRenderFn: () => "Payment",
        cellRenderFn: (a) => (
          <Badge
            variant={a.paymentStatus === "Completed" ? "default" : "secondary"}
          >
            {a.paymentStatus}
          </Badge>
        ),
        width: { kind: "fixed", value: 130, min: 100 },
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (a) => (
          <ActionCell
            actions={[
              {
                label: "Upload Report",
                icon: UploadCloud,
                onClick: () => handleUploadClick(a),
              },
            ]}
          />
        ),
        width: { kind: "fixed", value: 120, min: 100 },
      },
    ],
    []
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* Desktop Table */}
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
                <DataTableEmpty description="No appointments found" />
              )}
            />
          )}
        </Observer>
      </div>

      {/* Mobile Table */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2">
                <div className="space-y-3">
                  {store.currentAppointments.length > 0 ? (
                    store.currentAppointments.map((a) => (
                      <div
                        key={a.id}
                        className="bg-white p-4 rounded-xl shadow-sm border"
                      >
                        <div className="font-semibold text-lg">{a.doctor}</div>
                        <div className="text-sm text-gray-600">
                          Visit Type: {a.visitType}
                        </div>
                        <div className="text-sm text-gray-600">
                          Date: {formatDate(new Date(a.date))}
                        </div>
                        <div className="text-sm text-gray-600">
                          Time: {a.time}
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Badge
                            variant={
                              a.status === "Confirmed" ? "default" : "secondary"
                            }
                          >
                            {a.status}
                          </Badge>
                          <Badge
                            variant={
                              a.paymentStatus === "Completed"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {a.paymentStatus}
                          </Badge>
                        </div>
                        <Button
                          variant="link"
                          size="sm"
                          className="mt-3"
                          onClick={() => handleUploadClick(a)}
                        >
                          Upload Report
                        </Button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">
                      No appointments found
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Observer>
      </div>

      {/* Desktop Footer */}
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

      {/* Mobile Footer */}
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

      {/* Upload Report Dialog */}
      <DialogBox
        isOpen={isDialogOpen}
        title={`Upload Report for ${currentAppointment?.doctor || ""}`}
        message=""
        onClose={() => setIsDialogOpen(false)}
        confirmLabel={null} // We'll render our own buttons
      >
        <div className="space-y-3 mt-3">
          {/* Report Type */}
          <div className="space-y-1.5">
            <Label htmlFor="reportType">Report Type</Label>
            <Select
              value={selectedReportType}
              onValueChange={setSelectedReportType}
            >
              <SelectTrigger id="reportType">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Test">Test</SelectItem>
                <SelectItem value="Scan">Scan</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Upload File */}
          <div className="space-y-1.5">
            <Label htmlFor="fileUpload">Upload File</Label>
            <Input
              id="fileUpload"
              type="file"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-2 pt-3">
            <Button
              variant="outline"
              onClick={() => setIsDialogOpen(false)}
              disabled={isUploading}
            >
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleConfirmUpload}
              loading={isUploading}
            >
              Upload
            </Button>
          </div>
        </div>
      </DialogBox>

      {/* Appointment Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[400px]">
            <h3 className="text-lg font-semibold mb-2">Appointment Details</h3>
            <p>
              <strong>Doctor:</strong> {preview.doctor}
            </p>
            <p>
              <strong>Date:</strong> {formatDate(new Date(preview.date))}
            </p>
            <p>
              <strong>Time:</strong>{" "}
              {formatTime(new Date(`${preview.date} ${preview.time}`))}
            </p>
            <p>
              <strong>Status:</strong> {preview.status}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-4"
              onClick={() => setPreview(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
