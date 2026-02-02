// obstetric-history-section.tsx
import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { AdminDataTableContainer } from "@/features/shared/components/admin-containers/data-table-container";
import { DataTable } from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError
} from "@/features/shared/components/datatable/data-table-state-views";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";
import { AddObstetricHistoryDrawer } from "./addeditmodal";
import { ObstetricHistoryReadView } from "./read-view";
import { useObstetricHistoryStore } from "./context";
import type { ObstetricHistoryRow } from "./store";
import { useObstetricHistoryColumns } from "./table-column";

export function ObstetricHistorySection({ readonly = false }: { readonly?: boolean }) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteRowIndex, setDeleteRowIndex] = useState<number | null>(null);
  const [editingRowIndex, setEditingRowIndex] = useState<number | null>(null);
  const [viewRowIndex, setViewRowIndex] = useState<number | null>(null);
  const [viewModalData, setViewModalData] = useState<{
    title: string;
    content: string;
    pregnancyNo: number;
  } | null>(null);

  const handleRetry = () => {
    if (store.patientId) {
      store.loadObstetricHistory(store.patientId);
    }
  };

  const handleView = (index: number, row: ObstetricHistoryRow) => {
    const resolvedIndex =
      typeof index === "number" && index >= 0
        ? index
        : store.ObstetricHistory.findIndex(
          (r) =>
            (r.pregnancyNo?.value ?? "") === (row.pregnancyNo?.value ?? "")
        );
    setViewRowIndex(resolvedIndex >= 0 ? resolvedIndex : null);
  };

  const handleEdit = (index: number, row: ObstetricHistoryRow) => {
    const resolvedIndex =
      typeof index === "number" && index >= 0
        ? index
        : store.ObstetricHistory.findIndex(
          (r) =>
            (r.pregnancyNo?.value ?? "") === (row.pregnancyNo?.value ?? "")
        );
    const idx = resolvedIndex >= 0 ? resolvedIndex : -1;
    if (idx >= 0) store.openModalForEdit(idx);
    setEditingRowIndex(idx >= 0 ? idx : null);
    setIsAddModalOpen(true);
  };

  const handleDelete = (index: number) => {
    setDeleteRowIndex(index);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deleteRowIndex !== null) {
      store.deleteObstetricHistoryRow(deleteRowIndex);
      setDeleteRowIndex(null);
    }
    setDeleteDialogOpen(false);
  };

  const columns = useObstetricHistoryColumns({
    onEdit: handleEdit,
    onDelete: handleDelete,
    onView: handleView,
    onViewMore: setViewModalData,
    readonly: readonly
  });

  return (
    <>
      <DetailPanelCard className="pb-8">
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("sections.history.title")}</DetailPanelTitle>
            {!readonly && (
              <CreateButton
                type="button"
                variant="default"
                size="default"
                onClick={() => setIsAddModalOpen(true)}
                disabled={store.submitState.isLoading}
                text={t("actions.add")}
              />
            )}
          </div>
        </DetailPanelHeader>

        <AdminDataTableContainer>
          <Observer>
            {() => (
              <DataTable
                columns={columns}
                isInit={() => store.loadState.isInit}
                isLoading={() => store.loadState.isLoading}
                isError={() => store.loadState.isError}
                isLoaded={() => store.loadState.isLoaded}
                getError={() => store.loadState.error}
                getData={() => store.ObstetricHistory}
                errorRenderFn={(error) => {
                  const appError = toAppError(error);
                  return (
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{ onRetry: handleRetry }}
                    />
                  );
                }}
                emptyRenderFn={() => (
                  <DataTableEmpty description={t("table.empty")} />
                )}
              />
            )}
          </Observer>
        </AdminDataTableContainer>
      </DetailPanelCard>

      {/* View Modal for Risks/Remarks */}
      {viewModalData && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[500px] max-h-[600px] overflow-auto">
            <h2 className="text-lg font-semibold mb-4 border-b pb-3">
              {viewModalData.title} - {t("table.columns.pregnancy_no")}{" "}
              {viewModalData.pregnancyNo}
            </h2>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-gray-800 whitespace-pre-wrap break-words">
                {viewModalData.content}
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="outline" onClick={() => setViewModalData(null)}>
                {t("actions.close")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmationDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        title={t("dialogs.delete.title")}
        itemName={t("dialogs.delete.item_name")}
        customMessage={t("dialogs.delete.description")}
        confirmLabel={t("actions.delete")}
        cancelLabel={t("actions.cancel")}
        onConfirm={confirmDelete}
        onCancel={() => {
          setDeleteDialogOpen(false);
          setDeleteRowIndex(null);
        }}
      />

      <ObstetricHistoryReadView
        open={viewRowIndex !== null}
        onClose={() => setViewRowIndex(null)}
        rowIndex={viewRowIndex}
        readonly={readonly}
        onEdit={() => {
          if (viewRowIndex !== null) {
            const row = store.ObstetricHistory[viewRowIndex];
            setViewRowIndex(null);
            handleEdit(viewRowIndex, row);
          }
        }}
      />

      {/* Add/Edit Drawer */}
      <AddObstetricHistoryDrawer
        open={isAddModalOpen}
        onClose={() => {
          setEditingRowIndex(null);
          store.resetModalFields();
          setIsAddModalOpen(false);
        }}
        isEditing={editingRowIndex !== null}
        editingIndex={editingRowIndex}
      />
    </>
  );
}
