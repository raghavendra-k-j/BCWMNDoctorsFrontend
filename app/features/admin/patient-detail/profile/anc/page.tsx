import { AppError } from "@/core/error/app-error";
import { toAppError } from "@/core/error/app-error-factory";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import {
  DataTable,
  DataTableFooter,
  type ColumnDef,
} from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError,
} from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { Checkbox } from "@/ui/components/checkbox";
import { Edit, Printer, FileDown } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { VisitListContext, useVisitListStore } from "./context";
import {Header} from './header'
import { VisitListStore, type VisitItem } from "./store";
import AncAdd  from "../addanc/page";
import { appEnv } from "@/core/config/app-env";
import dayjs from "dayjs";


export default function DoctorAncListPage() {
  const storeRef = useRef<VisitListStore | null>(null);
  const navigate = useNavigate();

  if (!storeRef.current) {
    storeRef.current = new VisitListStore({ navigate });
  }

  return (
    <VisitListContext.Provider value={storeRef.current}>
      <PageInner />
    </VisitListContext.Provider>
  );
}

function PageInner() {
  const store = useVisitListStore();

  useEffect(() => {
    store.loadAppointments();
  }, [store]);

  return (
    <Observer>
      {() => (
        <AdminFixedMain>
          {store.showAncAdd ? (
            <AncAdd
              editData={store.editData ?? undefined}
              onBack={() => store.closeAncAdd()}
            />
          ) : (
            <>
             <Header />
              <DataTableContainer>
                <VisitTable />
               
              </DataTableContainer>
            </>
          )}
        </AdminFixedMain>
      )}
    </Observer>
  );
}

function VisitTable() {
  const store = useVisitListStore();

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
        id: "visit_type",
        headerRenderFn: () => "Visit Type",
        cellRenderFn: (a) => a.visit_type,
      },
      {
        id: "visit_date",
        headerRenderFn: () => "Visit Date",
         cellRenderFn: (a) => dayjs(a.visit_date).format(appEnv.dateFormat),
      },
      {
        id: "weight",
        headerRenderFn: () => "Weight (kg)",
        cellRenderFn: (a) => a.weight.toFixed(1),
      },
      {
        id: "bp",
        headerRenderFn: () => "BP (MMHG)",
        cellRenderFn: (a) => a.bp,
      },
      {
        id: "gest_age",
        headerRenderFn: () => "Gest Age",
        cellRenderFn: (a) => `${a.gest_age_weeks}w ${a.gest_age_days}d`,
      },
      {
        id: "complaints",
        headerRenderFn: () => "Complaints",
        cellRenderFn: (a) => a.complaints,
      },
      {
        id: "risks",
        headerRenderFn: () => "Risks",
        cellRenderFn: (a) => a.risks,
      },
      {
        id: "seen_by",
        headerRenderFn: () => "Seen By",
        cellRenderFn: (a) => a.seen_by,
      },
      {
        id: "next_visit",
        headerRenderFn: () => "Next Visit",
          cellRenderFn: (a) => dayjs(a.next_visit).format(appEnv.dateFormat),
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
              onClick: () => store.navigateToEditVisit(anc.id),
              disabled: store.selectedItems.size > 0, // ✅ disable when checkboxes are selected
            },
            {
              label: "Print",
              icon: Printer,
              onClick: () => store.printSingleVisit(anc.id),
              disabled: store.selectedItems.size > 0, // ✅ disable when checkboxes are selected
            },
          ]}
        />
      )}
    </Observer>
  ),
},

    ],
    [store]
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
          const appError = toAppError(error);
          return (
            <DataTableError
              message={appError.message}
              description={appError.description}
              appError={appError}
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
    </>
  );
}