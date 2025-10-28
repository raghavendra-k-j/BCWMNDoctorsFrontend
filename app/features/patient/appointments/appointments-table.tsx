import { useState, useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableLoader } from "@/features/shared/components/datatable/data-table-state-views";
import { Badge } from "@/ui/components/badge";
import { useAppointmentStore } from "./context";
import type { Appointment } from "@/domain/patients/appointments/models/appointment_model";
import { formatDate, formatTime } from "@/core/utils/date-fmt";

export function AppointmentsTable() {
  const store = useAppointmentStore();
  const [preview, setPreview] = useState<Appointment | null>(null);

  const columns = useMemo(
    () => [
      { id: "doctor", headerRenderFn: () => "Doctor", cellRenderFn: (a: Appointment) => a.doctor },
      { id: "visitType", headerRenderFn: () => "Visit Type", cellRenderFn: (a: Appointment) => a.visitType },
      {
        id: "date",
        headerRenderFn: () => "Date",
        cellRenderFn: (a: Appointment) => formatDate(new Date(a.date)), // ✅ formatted date
      },
      {
        id: "time",
        headerRenderFn: () => "Time",
        cellRenderFn: (a: Appointment) => {
          const fullDateTime = new Date(`${a.date} ${a.time}`);
          return formatTime(fullDateTime); // ✅ formatted time
        },
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (a: Appointment) => (
          <Badge variant={a.status === "Confirmed" ? "default" : "secondary"}>{a.status}</Badge>
        ),
      },
      {
        id: "paymentStatus",
        headerRenderFn: () => "Payment",
        cellRenderFn: (a: Appointment) => (
          <Badge variant={a.paymentStatus === "Completed" ? "default" : "secondary"}>{a.paymentStatus}</Badge>
        ),
      },
    ],
    []
  );

  return (
    <>
      {/* ✅ Desktop View */}
      <div className="hidden sm:block">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.appointments.length === 0}
              isError={() => false}
              isLoaded={() => store.appointments.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(e) => <div className="p-4 text-red-600">{e.message}</div>}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentAppointments}
              emptyRenderFn={() => <DataTableEmpty description="No appointments found" />}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Mobile View (Reactive via <Observer>) */}
      <Observer>
        {() => (
          <div className="block sm:hidden p-2 space-y-3">
            {store.currentAppointments.length > 0 ? (
              store.currentAppointments.map((a) => (
                <div key={a.id} className="bg-white p-4 rounded-xl shadow-sm border">
                  <div className="font-semibold text-lg">{a.doctor}</div>
                  <div className="text-sm text-gray-600">Visit Type: {a.visitType}</div>
                  <div className="text-sm text-gray-600">Date: {formatDate(new Date(a.date))}</div>
                  <div className="text-sm text-gray-600">
                    Time: {formatTime(new Date(`${a.date} ${a.time}`))}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Badge variant={a.status === "Confirmed" ? "default" : "secondary"}>{a.status}</Badge>
                    <Badge variant={a.paymentStatus === "Completed" ? "default" : "secondary"}>
                      {a.paymentStatus}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4">No appointments found</div>
            )}
          </div>
        )}
      </Observer>

      {/* ✅ Pagination Footer (Reactive) */}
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

      {/* ✅ Appointment Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl w-[400px]">
            <h3 className="text-lg font-semibold mb-2">Appointment Details</h3>
            <p><strong>Doctor:</strong> {preview.doctor}</p>
            <p><strong>Date:</strong> {formatDate(new Date(preview.date))}</p>
            <p><strong>Time:</strong> {formatTime(new Date(`${preview.date} ${preview.time}`))}</p>
            <p><strong>Status:</strong> {preview.status}</p>
            <button
              onClick={() => setPreview(null)}
              className="mt-4 px-4 py-2 bg-gray-200 rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
