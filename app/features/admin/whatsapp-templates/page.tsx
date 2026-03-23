import { useRef, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { AppError } from "@/core/error/app-error";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/components";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2, Eye } from "lucide-react";
import { WhatsappTemplateContext, useWhatsappTemplateStore } from "./context";
import { WhatsappTemplateStore } from "./store";
import { Header } from "./header";
import { formatDate } from "@/core/utils/date-fmt";

export default function WhatsappTemplatePage() {
  const navigate = useNavigate();
  const storeRef = useRef<WhatsappTemplateStore | null>(null);
  if (!storeRef.current) storeRef.current = new WhatsappTemplateStore(navigate);

  return (
    <WhatsappTemplateContext.Provider value={storeRef.current}>
      <PageInner />
    </WhatsappTemplateContext.Provider>
  );
}

function PageInner() {
  const store = useWhatsappTemplateStore();

  useEffect(() => {
    store.loadTemplatesList();
  }, [store.useCase, store.status, store.currentPage, store.searchQuery]);

  return (
    <AdminFixedMain>
      <Header />
      <DataTableContainer>
        <TemplatesTable />
      </DataTableContainer>
    </AdminFixedMain>
  );
}

function TemplatesTable() {
  const store = useWhatsappTemplateStore();
  const [preview, setPreview] = useState<{ message: string } | null>(null);

  const columns = useMemo<ColumnDef<any>[]>(
    () => [
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (t) => <TwoColCell primaryText={t.useCase.label} />,
        width: { kind: "fixed", value: 180, min: 150 },
      },
      {
        id: "message",
        headerRenderFn: () => "Message",
        cellRenderFn: (t) => t.message,
        width: { kind: "fixed", value: 400, min: 300 },
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (t) => (
          <Badge variant={t.status.value === "active" ? "default" : "secondary"}>
            {t.status.label}
          </Badge>
        ),
        width: { kind: "fixed", value: 120, min: 100 },
      },
      {
        id: "updatedAt",
        headerRenderFn: () => "Last Modified",
        cellRenderFn: (t) => <TwoColCell primaryText={formatDate(t.updatedAt)} />,
        width: { kind: "fixed", value: 150, min: 120 },
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (t) => (
          <ActionCell
            actions={[
              { label: "Preview", icon: Eye, onClick: () => setPreview(t) },
              {
                label: "Edit",
                icon: Edit,
                onClick: () => store.navigateToEditTemplate(t.id),
              },
              {
                label: "Delete",
                icon: Trash2,
                onClick: () => console.log("Delete WhatsApp:", t.id),
                variant: "destructive",
              },
            ]}
          />
        ),
        width: { kind: "fixed", value: 100, min: 90 },
      },
    ],
    [store]
  );

  return (
    <>
      <DataTable
        columns={columns}
        isInit={() => store.templateListState.isInit}
        isLoading={() => store.templateListState.isLoading}
        isError={() => store.templateListState.isError}
        isLoaded={() => store.templateListState.isLoaded}
        getError={() => store.templateListState.error as any}
        getData={() => store.templatesList}
        errorRenderFn={(error) => {
          const appError = AppError.fromAny(error);
          return (
            <DataTableError
              message={appError.message}
              description={appError.description}
              appError={appError}
              retryOptions={{ onRetry: () => store.loadTemplatesList() }}
            />
          );
        }}
        emptyRenderFn={() => <DataTableEmpty description="No WhatsApp templates found" />}
      />

      <Observer>
        {() =>
          store.templateListState.isLoaded ? (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              totalItems={store.templatesList.length}
              onPageChange={(p) => store.changePage(p)}
              onPageSizeChange={(s) => store.changePageSize(s)}
            />
          ) : null
        }
      </Observer>

      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">WhatsApp Template Preview</h2>
            <p className="text-gray-700 mb-6">{preview.message}</p>
            <button
              onClick={() => setPreview(null)}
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
