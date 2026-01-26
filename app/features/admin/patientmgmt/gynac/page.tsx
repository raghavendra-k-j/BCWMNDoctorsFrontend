
import { AppError } from "@/core/error/app-error";
import { useState } from "react";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef,
} from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError,
} from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Checkbox } from "@/ui/components/checkbox";
import { Edit, Printer } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate, useParams } from "react-router";
import { VisitListContext, useVisitListStore } from "./context";
import { useSessionStore } from "@/features/session/context";
import { Header } from "./header";
import { VisitListStore, type VisitItem } from "./store";
import GynacAdd from "./addeditgynac/add-gynac";
import GynacEdit from "./addeditgynac/edit-gynac";
import { facilityConfig } from "@/core/config/facility-config";
import dayjs from "dayjs";
import { buildGynecologyRecordsEditRoute } from "@/features/shared/routes/admin-routes";

export default function DoctorAncListPage() {
  const storeRef = useRef<VisitListStore | null>(null);
  const navigate = useNavigate();
  const sessionStore = useSessionStore();


  if (!storeRef.current) {
    storeRef.current = new VisitListStore({ navigate, sessionStore });
  }

  return (
    <VisitListContext.Provider value={storeRef.current}>
      <PageInner />
    </VisitListContext.Provider>
  );
}

function PageInner() {
  const store = useVisitListStore();
  const { patientId } = useParams();

  useEffect(() => {
    console.log("Gynac PageInner mounted");
    store.loadAppointments(patientId);
  }, [store, patientId]);

  console.log("Gynac PageInner render", {
    showAncAdd: store.showAncAdd,
    isLoaded: store.appointmentsState.isLoaded,
    isLoading: store.appointmentsState.isLoading,
    isError: store.appointmentsState.isError,
    itemCount: store.appointmentsState.value?.length
  });

  return (
    <Observer>
      {() => (
        <AdminFixedMain asChild>
          <div className="flex flex-col h-full">
            {store.showAncAdd ? (
              store.editData ? (
                <GynacEdit
                  editData={store.editData}
                  onBack={() => store.closeAncAdd()}
                />
              ) : (
                <GynacAdd onBack={() => store.closeAncAdd()} />
              )
            ) : (
              <>
                <Header />
                <AdminDataTableContainer>
                  <VisitTable />
                </AdminDataTableContainer>
              </>
            )}
          </div>
        </AdminFixedMain>
      )}
    </Observer>
  );
}

function VisitTable() {
  const store = useVisitListStore();
  const navigate = useNavigate();
  const { patientId } = useParams();

  const [modalData, setModalData] = useState<{ title: string; content: string } | null>(null);

  // Helper function to truncate text to 30 characters
  const truncateText = (text: string, maxLength: number = 10) => {
    if (!text) return "";
    const trimmed = text.trim();
    if (trimmed.length <= maxLength) return trimmed;
    return { text: trimmed.substring(0, maxLength), isTruncated: true };
  };


  const columns = useMemo<ColumnDef<VisitItem>[]>(
    () => [
      {
        id: "select",
        headerRenderFn: () => (
          <Observer>
            {() => (
              <Checkbox
                checked={
                  store.paginatedAppointments.length > 0 &&
                  store.paginatedAppointments.every((item) =>
                    store.selectedItems.has(item.id)
                  )
                }
                onCheckedChange={(checked) => {
                  if (checked) store.selectAllItems();
                  else store.clearSelection();
                }}
              />
            )}
          </Observer>
        ),
        cellRenderFn: (anc) => (
          <Observer>
            {() => (
              <Checkbox
                checked={store.selectedItems.has(anc.id)}
                onCheckedChange={() =>
                  store.toggleItemSelection(anc.id)
                }
              />
            )}
          </Observer>
        ),
      },
      {
        id: "visit_date",
        headerRenderFn: () => "Visit Date",
        cellRenderFn: (a) => dayjs(a.visit_date).format(facilityConfig.dateFormat),
      },
      {
        id: "weight",
        headerRenderFn: () => "Weight (KG)",
        cellRenderFn: (a) => a.weight.toFixed(1),
      },
      {
        id: "bp",
        headerRenderFn: () => "BP (MMHG)",
        cellRenderFn: (a) => a.bp,
      },

      {
        id: "complaints",
        headerRenderFn: () => "PresentComplaints",
        cellRenderFn: (a) => {
          const result = truncateText(a.complaints);
          if (typeof result === "string") return result || "No complaints";
          return (
            <span>
              {result.text}
              <span
                className="cursor-pointer text-gray-500 hover:text-gray-700 ml-1 text-lg font-bold"
                onClick={() => setModalData({ title: "Complaints", content: a.complaints })}
              >
                ...
              </span>
            </span>
          );
        },
      },
      {
        id: "seen_by",
        headerRenderFn: () => "Seen By",
        cellRenderFn: (a) => a.seen_by,
      },
      {
        id: "follow_up_date",
        headerRenderFn: () => "Follow-up Date",
        cellRenderFn: (a) => dayjs(a.follow_up_date).format(facilityConfig.dateFormat),
      },

      {
        id: "Action",
        headerRenderFn: () => "Action",
        cellRenderFn: (anc) => (
          <Observer>
            {() => (
              <ActionCell
                actions={[
                  {
                    label: "Edit",
                    icon: Edit,
                    onClick: () => navigate(buildGynecologyRecordsEditRoute(patientId!, anc.id.toString())),
                    disabled: store.selectedItems.size > 0,
                  },
                  {
                    label: "Print",
                    icon: Printer,
                    onClick: () => store.printSingleVisit(anc.id),
                    disabled: store.selectedItems.size > 0,
                  },
                ]}
              />
            )}
          </Observer>
        ),
      },
    ],
    [store, navigate, patientId]
  );

  return (
    <>
      <DataTable
        columns={columns}
        isInit={() => store.appointmentsState.isInit}
        isLoading={() => store.appointmentsState.isLoading}
        isError={() => store.appointmentsState.isError}
        isLoaded={() => store.appointmentsState.isLoaded}
        getError={() => store.appointmentsState.error as any}
        getData={() => store.paginatedAppointments}
        errorRenderFn={(error) => {
          const appError = AppError.fromAny(error);
          return (
            <DataTableError
              message={appError.message}
              description={appError.description}
              retryOptions={{ onRetry: () => store.loadAppointments() }}
            />
          );
        }}
        emptyRenderFn={() => (
          <DataTableEmpty description="No appointments found" />
        )}
      />
      <Observer>
        {() =>
          store.appointmentsState.isLoaded ? (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              totalItems={store.totalItems}
              onPageChange={(page) => store.changePage(page)}
              onPageSizeChange={(size) => store.changePageSize(size)}
            />
          ) : null
        }
      </Observer>

      {/* Preview Modal */}
      {modalData && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">{modalData.title}</h2>
            <p className="text-gray-700 mb-6">{modalData.content}</p>
            <button
              onClick={() => setModalData(null)}
              className="bg-gray-200 px-4 py-2 rounded-md"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}