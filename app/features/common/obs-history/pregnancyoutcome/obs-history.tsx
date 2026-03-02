// obstetric-history-section.tsx
import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { CreateButton } from "@/features/shared/components/button/create-button";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable } from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError
} from "@/features/shared/components/datatable/components";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { obstetricHistoryNamespace } from "@/i18n/namespaces";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";
import { AddObstetricHistoryDrawer } from "./addeditmodal";
import { useObstetricHistoryColumns } from "./table-column";
import { useObstetricHistoryStore } from "../context";
import type { ObstetricHistoryRow } from "./store";
import { ObstetricHistoryReadView } from "../view-modal-pregoutcome/read-view";
import { useMediaQuery } from "react-responsive";
import { Edit, Eye, Trash2 } from "lucide-react";

export function ObstetricHistorySection({ readonly = false }: { readonly?: boolean }) {
  const { t } = useTranslation([obstetricHistoryNamespace]);
  const store = useObstetricHistoryStore();
  const isMobile = useMediaQuery({ maxWidth: 767 });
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
      <DetailPanelCard className="pb-4">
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

        {isMobile ? (
          // Mobile: card-based list view
          <Observer>
            {() => {
              if (store.loadState.isLoading || store.loadState.isInit) {
                return (
                  <div className="p-6 text-center text-sm text-secondary">
                    Loading...
                  </div>
                );
              }

              if (store.loadState.isError) {
                const appError = toAppError(store.loadState.error);
                return (
                  <div className="p-4">
                    <DataTableError
                      message={appError.message}
                      description={appError.description}
                      retryOptions={{ onRetry: handleRetry }}
                    />
                  </div>
                );
              }

              if (store.ObstetricHistory.length === 0) {
                return (
                  <div className="p-8 text-center">
                    <p className="text-sm text-secondary">{t("table.empty")}</p>
                  </div>
                );
              }

              return (
                <div className="p-3 space-y-3">
                  {store.ObstetricHistory.map((row, index) => {
                    const pregnancyNo = row.pregnancyNo.value || String(index + 1);
                    const year = row.pregnancyYear.value || "-";
                    const gestAge = row.gestationalAge.value;
                    const delivery = row.modeOfDelivery.value;
                    const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const genders = (row.babyGender.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const weights = (row.babyWeight.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const babyCount = Math.max(outcomes.length, genders.length, weights.length);
                    const hasBabyDetails = babyCount > 0;
                    const risks = row.risks.value;
                    const remarks = row.remarks.value;

                    return (
                      <div
                        key={index}
                        className="rounded-lg border border-default p-3 space-y-2"
                      >
                        {/* Card header */}
                        <div className="flex items-center justify-between pb-1.5 border-b border-default">
                          <span className="text-sm font-semibold text-primary">
                            {t("table.columns.pregnancy_no")} #{pregnancyNo}
                          </span>
                          <span className="text-xs text-secondary font-medium bg-primary-50/30 px-2 py-0.5 rounded">
                            {year}
                          </span>
                        </div>

                        {/* Key details grid */}
                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                          {gestAge && (
                            <div className="space-y-0.5">
                              <p className="text-secondary font-medium">{t("table.columns.gestational_age")}</p>
                              <p className="text-on-surface font-semibold">{gestAge} wks</p>
                            </div>
                          )}
                          {delivery && (
                            <div className="space-y-0.5">
                              <p className="text-secondary font-medium">{t("table.columns.delivery_mode")}</p>
                              <p className="text-on-surface font-semibold">{delivery}</p>
                            </div>
                          )}
                        </div>

                        {/* Baby details */}
                        {hasBabyDetails && (
                          <div className="text-xs space-y-1">
                            <p className="text-secondary font-medium">Baby Details</p>
                            {Array.from({ length: babyCount }).map((_, i) => (
                              <div key={i} className="ml-1 flex flex-wrap gap-1 text-on-surface">
                                <span className="text-primary/70 font-semibold">{i + 1}.</span>
                                <span>{outcomes[i] || "-"}</span>
                                <span className="text-secondary">·</span>
                                <span>{genders[i] || "-"}</span>
                                {weights[i] && (
                                  <>
                                    <span className="text-secondary">·</span>
                                    <span>{weights[i]}g</span>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Risks */}
                        {risks && (
                          <div className="text-xs space-y-0.5">
                            <p className="text-secondary font-medium">{t("table.columns.risks")}</p>
                            <p className="text-on-surface">{risks}</p>
                          </div>
                        )}

                        {/* Remarks */}
                        {remarks && (
                          <div className="text-xs space-y-0.5">
                            <p className="text-secondary font-medium">{t("table.columns.remarks")}</p>
                            <p className="text-on-surface">{remarks}</p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="pt-1.5 flex gap-1 justify-end border-t border-default">
                          <Button
                            variant="ghost"
                            size="sm"
                            type="button"
                            className="h-7 px-2 text-xs gap-1"
                            onClick={() => handleView(index, row)}
                          >
                            <Eye size={12} />
                            {t("table.actions.view")}
                          </Button>
                          {!readonly && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                className="h-7 px-2 text-xs gap-1"
                                onClick={() => handleEdit(index, row)}
                              >
                                <Edit size={12} />
                                {t("table.actions.edit")}
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                type="button"
                                className="h-7 px-2 text-xs gap-1 text-destructive hover:text-destructive"
                                onClick={() => handleDelete(index)}
                              >
                                <Trash2 size={12} />
                                {t("actions.delete")}
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            }}
          </Observer>
        ) : (
          // Desktop: standard table view
          <DataTableContainer>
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
          </DataTableContainer>
        )}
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
