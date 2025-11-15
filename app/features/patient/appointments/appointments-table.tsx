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
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/ui/components/dropdown-menu";
import { Button } from "@/ui/components/button/button";
import { PatientUploadReportsRoute } from "@/features/shared/routes/patient-routes"; 

export function AppointmentsTable() {
  return <AppointmentsTableInner />;
}

function AppointmentsTableInner() {
  const store = useAppointmentStore();
  const [preview, setPreview] = useState<Appointment | null>(null);
  const navigate = useNavigate();

  // ✅ Navigation: pass only appointment ID
  const handleUploadReport = (appointment: Appointment) => {
    //navigate(`/patient/upload-report/${appointment.id}`);
    navigate(PatientUploadReportsRoute.replace(":id", String(appointment.id)));

  };

  // ✅ Table columns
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
          <Badge variant={a.status === "Confirmed" ? "default" : "secondary"}>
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
      // ✅ Actions column
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (a) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleUploadReport(a)}>
                Upload Report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
        width: { kind: "fixed", value: 120, min: 100 },
      },
    ],
    []
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* ✅ Desktop Table */}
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

      {/* ✅ Mobile Table */}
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
                        <div className="flex justify-between items-center mt-3">
                          <div className="flex gap-2">
                            <Badge
                              variant={
                                a.status === "Confirmed"
                                  ? "default"
                                  : "secondary"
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
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 p-0"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleUploadReport(a)}
                              >
                                Upload Report
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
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

      {/* ✅ Footers */}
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

      {/* ✅ Preview Modal */}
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
            <button
              onClick={() => setPreview(null)}
              className="mt-4 px-4 py-2 bg-gray-200 rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
