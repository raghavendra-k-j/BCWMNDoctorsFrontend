import { useState, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router";
import { Observer } from "mobx-react-lite";
import { AppError } from "@/core/error/app-error";
import { formatDate } from "@/core/utils/date-fmt";
import type { EmailTemplateListItem } from "@/domain/common/models/email-template-list-item";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { AdminFixedMain } from "@/features/shared/components/admin-containers/admin-main";
import { DataTable, DataTableFooter, type ColumnDef } from "@/features/shared/components/datatable";
import { DataTableEmpty, DataTableError } from "@/features/shared/components/datatable/data-table-state-views";
import { ActionCell } from "@/features/shared/components/table-cells/action-cell";
import { TwoColCell } from "@/features/shared/components/table-cells/two-col-cell";
import { Badge } from "@/ui/components/badge";
import { Edit, Trash2, Eye } from "lucide-react";
import { AdminEmailTemplatesSettingContext, useAdminEmailTemplatesSettingStore } from "./context";
import { AdminEmailTemplatesSettingStore } from "./store";
import { Header } from "./header";
import { EmailTemplatePreview } from "./EmailTemplatePreview"; // ✅ import your separate preview component

export default function EmailTemplateSettings() {
  const storeRef = useRef<AdminEmailTemplatesSettingStore | null>(null);
  const navigate = useNavigate();

  if (!storeRef.current) {
    storeRef.current = new AdminEmailTemplatesSettingStore({ navigate });
  }

  return (
    <AdminEmailTemplatesSettingContext.Provider value={storeRef.current}>
      <PageInner />
    </AdminEmailTemplatesSettingContext.Provider>
  );
}

function PageInner() {
  const store = useAdminEmailTemplatesSettingStore();

  useEffect(() => {
    store.loadTemplatesList();
  }, [store.useCase, store.status, store.currentPage, store.searchQuery]);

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
  const store = useAdminEmailTemplatesSettingStore();

  // --- Preview modal state ---
  const [previewTemplate, setPreviewTemplate] = useState<EmailTemplateListItem | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const columns = useMemo<ColumnDef<EmailTemplateListItem>[]>(() => [
    {
      id: "id",
      headerRenderFn: () => "ID",
      cellRenderFn: (template) => `#${template.id}`,
      width: { kind: "fixed", value: 80, min: 80 },
    },
    {
      id: "useCase",
      headerRenderFn: () => "Use Case",
      cellRenderFn: (template) => (
        <TwoColCell
          primaryText={template.useCase.label}
          secondaryText={template.useCase.description}
        />
      ),
      width: { kind: "fixed", value: 220, min: 180 },
    },
    {
      id: "subject",
      headerRenderFn: () => "Subject",
      cellRenderFn: (template) => template.subject,
    },
    {
      id: "status",
      headerRenderFn: () => "Status",
      cellRenderFn: (template) => (
        <Badge variant={template.status.value === "active" ? "default" : "secondary"}>
          {template.status.label}
        </Badge>
      ),
      width: { kind: "fixed", value: 100, min: 100 },
    },
    {
      id: "updatedAt",
      headerRenderFn: () => "Last Modified",
      cellRenderFn: (template) => (
        <TwoColCell
          primaryText={formatDate(template.updatedAt)}
          secondaryText={`by ${template.updatedBy}`}
        />
      ),
      width: { kind: "fixed", value: 140, min: 140 },
    },
    {
      id: "actions",
      headerRenderFn: () => "Actions",
      cellRenderFn: (template) => (
        <ActionCell
          actions={[
            {
              label: "Preview",
              icon: Eye,
              onClick: () => {
                setPreviewTemplate(template);
                setIsPreviewOpen(true);
              },
            },
            {
              label: "Edit",
              icon: Edit,
              onClick: () => store.navigateToEditTemplate(template.id),
            },
            {
              label: "Delete",
              icon: Trash2,
              onClick: () => console.log("Delete template:", template.id),
              variant: "destructive",
            },
          ]}
        />
      ),
      width: { kind: "fixed", value: 80, min: 80 },
    },
  ], [store]);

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
              retryOptions={{ onRetry: () => store.loadTemplatesList() }}
            />
          );
        }}
        emptyRenderFn={() => <DataTableEmpty description="No email templates found" />}
      />

      <Observer>
        {() =>
          store.templateListState.isLoaded ? (
            <DataTableFooter
              currentPage={store.currentPage}
              pageSize={store.pageSize}
              totalItems={store.templatesQueryRes.pageInfo.totalItems}
              onPageChange={(page) => store.changePage(page)}
              onPageSizeChange={(size) => store.changePageSize(size)}
            />
          ) : null
        }
      </Observer>

      {/* ✅ External Preview Modal */}
      <EmailTemplatePreview
        template={previewTemplate}
        open={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
      />
    </>
  );
}
