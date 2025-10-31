import { useState, useMemo } from "react";
import { Observer } from "mobx-react-lite";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableLoader } from "@/features/shared/components/datatable/data-table-state-views";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";
import { Badge } from "@/ui/components/badge";
import { useVisitStore } from "./context";
import type { Visit } from "@/domain/patients/visits/models/visit_model";
import { formatDate, formatTime } from "@/core/utils/date-fmt";

export function VisitsTable() {
  return <VisitsTableInner />;
}

function VisitsTableInner() {
  const store = useVisitStore();
  const [preview, setPreview] = useState<Visit | null>(null);

  const columns = useMemo(
    () => [
      { id: "patient", headerRenderFn: () => "Patient", cellRenderFn: (v: Visit) => v.patient },
      { id: "doctor", headerRenderFn: () => "Doctor", cellRenderFn: (v: Visit) => v.doctor },
      { id: "department", headerRenderFn: () => "Department", cellRenderFn: (v: Visit) => v.department },
      { id: "date", headerRenderFn: () => "Date", cellRenderFn: (v: Visit) => formatDate(new Date(v.date)) },
      {
        id: "time",
        headerRenderFn: () => "Time",
        cellRenderFn: (v: Visit) => v.time,
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (v: Visit) => (
          <Badge variant={v.status === "Completed" ? "default" : "secondary"}>{v.status}</Badge>
        ),
      },
      {
        id: "payment",
        headerRenderFn: () => "Payment",
        cellRenderFn: (v: Visit) => (
          <Badge variant={v.paymentStatus === "Paid" ? "default" : "secondary"}>{v.paymentStatus}</Badge>
        ),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* ✅ Desktop View - Fixed header + scrollable table */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.visits.length === 0}
              isError={() => false}
              isLoaded={() => store.visits.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(e) => <div className="p-4 text-red-600">{e.message}</div>}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentVisits}
              emptyRenderFn={() => <DataTableEmpty description="No visits found" />}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Mobile View - Scrollable list */}
      <div className="block sm:hidden flex-1 overflow-hidden">
        <Observer>
          {() => (
            <div className="h-full flex flex-col">
              <div className="overflow-y-auto flex-1 p-2">
                <div className="space-y-3">
                  {store.currentVisits.length > 0 ? (
                    store.currentVisits.map((v) => (
                      <div key={v.id} className="bg-white p-4 rounded-xl shadow-sm border">
                        <div className="font-semibold text-lg">{v.patient}</div>
                        <div className="text-sm text-gray-600">Doctor: {v.doctor}</div>
                        <div className="text-sm text-gray-600">Department: {v.department}</div>
                        <div className="text-sm text-gray-600">Date: {formatDate(new Date(v.date))}</div>
                        <div className="text-sm text-gray-600">Time: {v.time}</div>
                        <div className="flex gap-2 mt-2">
                          <Badge variant={v.status === "Completed" ? "default" : "secondary"}>{v.status}</Badge>
                          <Badge variant={v.paymentStatus === "Paid" ? "default" : "secondary"}>{v.paymentStatus}</Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-gray-500 py-4">No visits found</div>
                  )}
                </div>
              </div>
            </div>
          )}
        </Observer>
      </div>

      {/* ✅ Desktop Footer */}
      <div className="hidden sm:block">
        <Observer>
          {() => (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredVisits.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Mobile Footer - fixed at bottom */}
      <div className="block sm:hidden">
        <Observer>
          {() => (
            <DataTableFooterMobile
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredVisits.length}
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
            <h3 className="text-lg font-semibold mb-2">Visit Details</h3>
            <p><strong>Patient:</strong> {preview.patient}</p>
            <p><strong>Doctor:</strong> {preview.doctor}</p>
            <p><strong>Department:</strong> {preview.department}</p>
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
    </div>
  );
}
