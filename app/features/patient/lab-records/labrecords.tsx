import { useRef, useEffect, useMemo, useState } from "react";
import { Observer } from "mobx-react-lite";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError,
  DataTableLoader,
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Eye, FileText } from "lucide-react";
import { formatDate, formatTime } from "@/core/utils/date-fmt";
import { DataTableFooterMobile } from "@/features/shared/components/datatable/data-table-mobile-responsive-footer";

import {
  PatientLabRecordsContext,
  usePatientLabRecordsStore,
} from "./context";
import { PatientLabRecordsStore } from "./store";
import { LabRecordsHeader } from "./header";
import type { LabRecord } from "@/domain/patients/labrecords/models/lab_record_model";

export default function LabRecordsPage() {
  const storeRef = useRef<PatientLabRecordsStore | null>(null);
  if (!storeRef.current) storeRef.current = new PatientLabRecordsStore();

  return (
    <PatientLabRecordsContext.Provider value={storeRef.current}>
      <PageInner />
    </PatientLabRecordsContext.Provider>
  );
}

function PageInner() {
  const store = usePatientLabRecordsStore();

  useEffect(() => {
    store.loadRecords();
  }, [store]);

  return (
    <AdminFixedMain>
      <LabRecordsHeader />
      <AdminDataTableContainer>
        <LabRecordsTable />
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}

function LabRecordsTable() {
  const store = usePatientLabRecordsStore();
  const [preview, setPreview] = useState<LabRecord | null>(null);

  const columns = useMemo(
    () => [
      {
        id: "testName",
        headerRenderFn: () => "Test Name",
        cellRenderFn: (r: LabRecord) => <TwoColCell primaryText={r.testName} />,
      },
      {
        id: "testDate",
        headerRenderFn: () => "Test Date",
        cellRenderFn: (r: LabRecord) => formatDate(new Date(r.testDate)),
      },
      {
        id: "conductedBy",
        headerRenderFn: () => "Conducted By",
        cellRenderFn: (r: LabRecord) => r.conductedBy,
      },
      {
        id: "suggestedBy",
        headerRenderFn: () => "Suggested By",
        cellRenderFn: (r: LabRecord) => r.suggestedBy,
      },
      {
        id: "report",
        headerRenderFn: () => "Report",
        cellRenderFn: (r: LabRecord) =>
          r.reportUrl ? (
            <a
              href={r.reportUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-blue-600 hover:underline"
            >
              <FileText size={14} /> {r.reportUrl.split("/").pop()}
            </a>
          ) : (
            <span className="text-gray-500 flex items-center gap-1">
              <FileText size={14} /> Not uploaded
            </span>
          ),
      },
      {
        id: "paymentStatus",
        headerRenderFn: () => "Payment Status",
        cellRenderFn: (r: LabRecord) => (
          <Badge
            variant={r.paymentStatus === "Completed" ? "default" : "secondary"}
          >
            {r.paymentStatus}
          </Badge>
        ),
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (r: LabRecord) => (
          <ActionCell
            actions={[
              {
                label: "Preview",
                icon: Eye,
                onClick: () => setPreview(r),
              },
            ]}
          />
        ),
      },
    ],
    []
  );

  return (
    <div className="flex flex-col min-h-0 flex-1">
      {/* ✅ Desktop View - Fixed Header + Scrollable Table */}
      <div className="hidden sm:flex flex-col min-h-0 flex-1">
        <Observer>
          {() => (
            <DataTable
              columns={columns}
              isInit={() => false}
              isLoading={() => store.records.length === 0}
              isError={() => false}
              isLoaded={() => store.records.length > 0}
              getError={() => new Error("No error")}
              errorRenderFn={(err) => (
                <DataTableError message={err?.message || "An error occurred"} />
              )}
              loadingRenderFn={() => <DataTableLoader />}
              getData={() => store.currentRecords}
              emptyRenderFn={() => (
                <DataTableEmpty description="No lab records found" />
              )}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Mobile View - Scrollable Card Layout */}
      <div className="block sm:hidden flex-1 overflow-hidden">
         <Observer>
      {() => (
        <div className="h-full flex flex-col">
          <div className="overflow-y-auto flex-1 p-2">
          <div className="grid grid-cols-1 gap-4">
            {store.currentRecords.map((record) => (
              <div
                key={record.id}
                className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
              >
                <h3 className="font-semibold text-lg">{record.testName}</h3>
                <p className="text-gray-600">
                  Test Date: {formatDate(new Date(record.testDate))}
                </p>
                <p className="text-gray-600">
                  Conducted By: {record.conductedBy}
                </p>
                <p className="text-gray-600">
                  Suggested By: {record.suggestedBy}
                </p>
                <p className="text-gray-600">
                  Report:{" "}
                  {record.reportUrl ? (
                    <a
                      href={record.reportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {record.reportUrl.split("/").pop()}
                    </a>
                  ) : (
                    "Not uploaded"
                  )}
                </p>
                <Badge
                  variant={
                    record.paymentStatus === "Completed"
                      ? "default"
                      : "secondary"
                  }
                >
                  {record.paymentStatus}
                </Badge>
                <button
                  onClick={() => setPreview(record)}
                  className="mt-2 bg-primary-600 text-white px-3 py-1 rounded-md"
                >
                  Preview
                </button>
              </div>
            ))}
            {store.currentRecords.length === 0 && (
              <p className="text-center text-gray-500 mt-6">
                No lab records found
              </p>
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
              totalItems={store.filteredRecords.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Mobile Footer */}
      <div className="block sm:hidden">
        <Observer>
          {() => (
            <DataTableFooterMobile
              currentPage={store.currentPage}
              pageSize={store.entriesPerPage}
              totalItems={store.filteredRecords.length}
              onPageChange={(p) => (store.currentPage = p)}
              onPageSizeChange={(s) => (store.entriesPerPage = s)}
            />
          )}
        </Observer>
      </div>

      {/* ✅ Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">
              {preview.testName} - Preview
            </h2>
            <p className="text-gray-700 mb-3">
              Conducted By: {preview.conductedBy}
            </p>
            <p className="text-gray-700 mb-3">
              Suggested By: {preview.suggestedBy}
            </p>
            <p className="text-gray-700 mb-3">
              Test Date: {formatDate(new Date(preview.testDate))}
            </p>
            <p className="text-gray-700 mb-6">
              Report: {preview.reportUrl || "Not uploaded"}
            </p>
            <button
              onClick={() => setPreview(null)}
              className="bg-gray-200 px-4 py-2 rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
