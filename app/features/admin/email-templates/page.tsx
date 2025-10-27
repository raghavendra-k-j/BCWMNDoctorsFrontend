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
import { EmailTemplateContext, useEmailTemplateStore } from "./context";
import { EmailTemplateStore } from "./store";
import { Header } from "./header";
import { formatDate } from "@/core/utils/date-fmt";

export default function EmailTemplatePage() {
  const navigate = useNavigate();
  const storeRef = useRef<EmailTemplateStore | null>(null);

  if (!storeRef.current) {
    storeRef.current = new EmailTemplateStore(navigate);
  }

  return (
    <EmailTemplateContext.Provider value={storeRef.current}>
      <PageInner />
    </EmailTemplateContext.Provider>
  );
}

function PageInner() {
  const store = useEmailTemplateStore();

  useEffect(() => {
    store.loadTemplatesList();
  }, [store]);

  return (
    <AdminFixedMain>
      <Header />
      <AdminDataTableContainer>
        <TemplatesTable />
      </AdminDataTableContainer>
    </AdminFixedMain>
  );
}

function TemplatesTable() {
  const store = useEmailTemplateStore();
  const [preview, setPreview] = useState<{ subject: string; body: string } | null>(null);

  const columns = useMemo(
    () => [
      {
        id: "id",
        headerRenderFn: () => "ID",
        cellRenderFn: (t: any) => `#${t.id}`,
      },
      {
        id: "useCase",
        headerRenderFn: () => "Use Case",
        cellRenderFn: (t: any) => <TwoColCell primaryText={t.useCase.label} />,
      },
      {
        id: "subject",
        headerRenderFn: () => "Subject",
        cellRenderFn: (t: any) => t.subject,
      },
      {
        id: "status",
        headerRenderFn: () => "Status",
        cellRenderFn: (t: any) => (
          <Badge variant={t.status.value === "active" ? "default" : "secondary"}>
            {t.status.label}
          </Badge>
        ),
      },
      {
        id: "updatedAt",
        headerRenderFn: () => "Last Modified",
        cellRenderFn: (t: any) => (
          <TwoColCell primaryText={formatDate(t.updatedAt)} />
        ),
      },
      {
        id: "actions",
        headerRenderFn: () => "Actions",
        cellRenderFn: (t: any) => (
          <ActionCell
            actions={[
              {
                label: "Preview",
                icon: Eye,
                onClick: () => setPreview({ subject: t.subject, body: t.body }),
              },
              {
                label: "Edit",
                icon: Edit,
                onClick: () => store.navigateToEditTemplate(t.id),
              },
              {
                label: "Delete",
                icon: Trash2,
                onClick: () => console.log("Delete Email Template:", t.id),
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
      <Observer>
        {() => (
          <DataTable
            columns={columns}
            isInit={() => store.templateListState.isInit}
            isLoading={() => store.templateListState.isLoading}
            isError={() => store.templateListState.isError}
            isLoaded={() => store.templateListState.isLoaded}
            getError={() => store.templateListState.error}
            getData={() => store.templatesList}
            onRowClick={(item) => {
              store.navigateToEditTemplate(item.id);
            }}
            errorRenderFn={(error) => {
              const appError = AppError.fromAny(error);
              return (
                <DataTableError
                  message={appError.message}
                  description={appError.description}
                  retryOptions={{ onRetry: () => store.loadTemplatesList() }}
                />
              );
            }}
            emptyRenderFn={() => <DataTableEmpty description="No Email templates found" />}
          />
        )}
      </Observer>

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
          <div className="bg-white rounded-xl shadow-lg p-6 w-[600px]">
            <h2 className="text-lg font-semibold mb-3">Email Preview</h2>
            <h3 className="font-medium mb-2">{preview.subject}</h3>
            <div
              className="border p-4 rounded-md bg-gray-50 text-gray-700"
              dangerouslySetInnerHTML={{ __html: preview.body }}
            />
            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setPreview(null)}
                className="bg-gray-200 px-4 py-2 rounded-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}