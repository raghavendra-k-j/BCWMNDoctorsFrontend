import { useRef, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Observer } from "mobx-react-lite";
import { AppError } from "@/core/error/app-error";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable, DataTableFooter } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2, Eye } from "lucide-react";
import { WhatsappMessageContext, useWhatsappMessageStore } from "./context";
import { WhatsappMessageStore } from "./store";
import { Header } from "./header";
import { formatDate } from "@/core/utils/date-fmt";

export default function WhatsappMessagePage() {
  const navigate = useNavigate();
  const storeRef = useRef<WhatsappMessageStore | null>(null);
  if (!storeRef.current) storeRef.current = new WhatsappMessageStore(navigate);

  return (
    <WhatsappMessageContext.Provider value={storeRef.current}>
      <PageInner />
    </WhatsappMessageContext.Provider>
  );
}

function PageInner() {
  const store = useWhatsappMessageStore();

  useEffect(() => {
    store.loadMessagesList();
  }, [store.useCase, store.status, store.currentPage, store.searchQuery]);

  return (
    <AdminFixedMain>
      <Header />
      <AdminDataTableContainer>
        <MessagesTable />
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}

function MessagesTable() {
  const store = useWhatsappMessageStore();
  const [preview, setPreview] = useState<{ message: string } | null>(null);

  const columns = useMemo(
    () => [
      {
        id: "id",
        headerRenderFn: () => "ID",
        cellRenderFn: (m: any) => `#${m.id}`,
      },
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (m: any) => <TwoColCell primaryText={m.useCase.label} />,
      },
      {
        id: "message",
        headerRenderFn: () => "Message",
        cellRenderFn: (m: any) => m.message,
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (m: any) => (
          <Badge variant={m.status.value === "active" ? "default" : "secondary"}>
            {m.status.label}
          </Badge>
        ),
      },
      {
        id: "updatedAt",
        headerRenderFn: () => "Last Modified",
        cellRenderFn: (m: any) => (
          <TwoColCell primaryText={formatDate(m.updatedAt)}  />
        ),
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (m: any) => (
          <ActionCell
            actions={[
              {
                label: "Preview",
                icon: Eye,
                onClick: () => setPreview(m),
              },
              {
                label: "Edit",
                icon: Edit,
                onClick: () => store.navigateToEditMessage(m.id),
              },
              {
                label: "Delete",
                icon: Trash2,
                onClick: () => console.log("Delete WhatsApp:", m.id),
                variant: "destructive",
              },
            ]}
          />
        ),
      },
    ],
    [store]
  );

  return (
    <>
      <DataTable
        columns={columns}
        isInit={() => store.messageListState.isInit}
        isLoading={() => store.messageListState.isLoading}
        isError={() => store.messageListState.isError}
        isLoaded={() => store.messageListState.isLoaded}
        getError={() => store.messageListState.error as any}
        getData={() => store.messagesList}
        errorRenderFn={(error) => {
          const appError = AppError.fromAny(error);
          return (
            <DataTableError
              message={appError.message}
              description={appError.description}
              retryOptions={{ onRetry: () => store.loadMessagesList() }}
            />
          );
        }}
        emptyRenderFn={() => <DataTableEmpty description="No WhatsApp messages found" />}
      />

      <Observer>
        {() =>
          store.messageListState.isLoaded ? (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              totalItems={store.messagesList.length}
              onPageChange={(p) => store.changePage(p)}
              onPageSizeChange={(s) => store.changePageSize(s)}
            />
          ) : null
        }
      </Observer>

      {preview && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[400px]">
            <h2 className="text-lg font-semibold mb-3">WhatsApp Message Preview</h2>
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
