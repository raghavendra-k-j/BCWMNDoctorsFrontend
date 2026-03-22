import React, { useEffect, useMemo } from "react";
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
import { Observer } from "mobx-react-lite";
// import { Header } from "../header";
import { VisitListProvider, useVisitListStore } from "./context";
import type { VisitItem } from "./store";

export default function VititPatientsListPage() {
  return (
    <VisitListProvider>
      <PageInner />
    </VisitListProvider>
  );
}

function PageInner() {
  const store = useVisitListStore();

  useEffect(() => {
    store.loadAppointments();
  }, [store.currentPage, store.pageSize, store.searchQuery]);

  return (
    <AdminFixedMain>
      {/* <Header /> */}
      <DataTableContainer>
        <VisitTable />
      </DataTableContainer>
    </AdminFixedMain>
  );
}

function VisitTable() {
  const store = useVisitListStore();

  const columns = useMemo<ColumnDef<VisitItem>[]>(
    () => [
      { id: "visit_date", headerRenderFn: () => "Visit Date", cellRenderFn: (a) => a.visit_date },
      { id: "weight", headerRenderFn: () => "Weight", cellRenderFn: (a) => a.weight },
      { id: "bp", headerRenderFn: () => "BP (mmHg)", cellRenderFn: (a) => a.bp },
      { id: "pulse", headerRenderFn: () => "Pulse (BPM)", cellRenderFn: (a) => a.pulse },
      { id: "complaints", headerRenderFn: () => "Complaints", cellRenderFn: (a) => a.complaints },
      { id: "risks", headerRenderFn: () => "Risks", cellRenderFn: (a) => a.risks },
      { id: "followup", headerRenderFn: () => "Follow Up", cellRenderFn: (a) => a.followup },
    ],
    []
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
