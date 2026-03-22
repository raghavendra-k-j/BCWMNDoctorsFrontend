// obstetric-history-section.tsx
import { toAppError } from "@/core/error/app-error-factory";
import { useSessionStore } from "@/features/session/context";
import { CreateButton } from "@/features/shared/components/button/create-button";
import {
  DetailPanelCard,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTable } from "@/features/shared/components/datatable";
import {
  DataTableEmpty,
  DataTableError
} from "@/features/shared/components/datatable/components";
import { canCreateObstetricHistory, canEditObstetricHistory, canViewObstetricHistory } from "@/features/shared/permissions";
import { baseNamespace, obstetricHistoryNamespace } from "@/i18n/namespaces";
import { DeleteConfirmationDialog } from "@/ui/components/alert-dialog";
import { Button } from "@/ui/components/button";
import { Edit, Eye, Trash2 } from "lucide-react";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useMediaQuery } from "react-responsive";
import { ComponentForbidden } from "../../shared/components/component-forbidden";
import { useObstetricHistoryStore } from "../context";
import { ObstetricHistoryReadView } from "../view-modal-pregoutcome/read-view";
import { AddObstetricHistoryDrawer } from "./addeditmodal";
import type { ObstetricHistoryRow } from "./store";
import { useObstetricHistoryColumns } from "./table-column";

export function ObstetricHistorySection({ readonly = false }: { readonly?: boolean }) {
  const { t } = useTranslation([obstetricHistoryNamespace, baseNamespace]);
  const store = useObstetricHistoryStore();
  const isMobile = useMediaQuery({ maxWidth: 767 });
  const sessionStore = useSessionStore();
  const currentUser = sessionStore.currentUser;
  
  // Compute Permissions
  const canView = currentUser.isPatient ? true : canViewObstetricHistory(sessionStore.adminUser.sessionRole);
  const canCreate = currentUser.isPatient ? false : canCreateObstetricHistory(sessionStore.adminUser.sessionRole);
  const canEdit = currentUser.isPatient ? false : canEditObstetricHistory(sessionStore.adminUser.sessionRole);
  
  // Check Permission
  if(!canView) {
    return (<ComponentForbidden />);
  }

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
    readonly: readonly,
    canView,
    canCreate,
    canEdit
  });

  return (
    <>
      <DetailPanelCard className="pb-4">
        <DetailPanelHeader>
          <div className="flex justify-between items-center">
            <DetailPanelTitle>{t("sections.history.title")}</DetailPanelTitle>
            {canCreate && (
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
                    {t("messages.loading", { ns: baseNamespace })}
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
                      appError={appError}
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
                <div className="p-2.5 space-y-2.5">
                  {store.ObstetricHistory.map((row, index) => {
                    const pregnancyNo = row.pregnancyNo.value || String(index + 1);
                    const year = row.pregnancyYear.value || "-";
                    const gestAge = row.gestationalAge.value;
                    const outcomes = (row.pregnancyOutcome.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const genders = (row.babyGender.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const weights = (row.babyWeight.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const babyCount = Math.max(outcomes.length, genders.length, weights.length);
                    const hasBabyDetails = babyCount > 0;
                    const risks = row.risks.value;
                    const remarks = row.remarks.value;

                    const deliveries = (row.modeOfDelivery.value || "").split(",").map(s => s.trim()).filter(Boolean);
                    const allSameDelivery = deliveries.length > 0 && deliveries.every(d => d === deliveries[0]);
                    const deliveryDisplay = allSameDelivery
                      ? (deliveries.length > 1 ? `${deliveries[0]} ×${deliveries.length}` : deliveries[0])
                      : null;
                    const mixedDeliveries = !allSameDelivery && deliveries.length > 1;

                    return (
                      <div key={index} className="rounded-lg border border-default px-3 py-3 space-y-1.5">

                        {/* Header: title + year + actions */}
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold text-primary">
                            {t("table.columns.pregnancy_no")} #{pregnancyNo}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[13px] font-medium text-secondary bg-muted/60 border border-default px-2 py-1 rounded">
                              {year}
                            </span>
                            {canView && (
                              <Button
                                variant="outline"
                                size="sm"
                                type="button"
                                className="h-[30px] px-2.5 text-[13px] gap-1 text-primary border-primary/40 hover:bg-primary/5 hover:text-primary"
                                onClick={() => handleView(index, row)}
                              >
                                <Eye size={11} />
                                {t("table.actions.view")}
                              </Button>
                            )}
                            {canEdit && !readonly && (
                              <>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  type="button"
                                  className="h-6 w-6 p-0"
                                  onClick={() => handleEdit(index, row)}
                                >
                                  <Edit size={12} />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  type="button"
                                  className="h-6 w-6 p-0"
                                  onClick={() => handleDelete(index)}
                                >
                                  <Trash2 size={12} />
                                </Button>
                              </>
                            )}
                          </div>
                        </div>

                        {/* Info: single fetus = inline compact, multi fetus = labeled rows */}
                        {babyCount <= 1 ? (
                          (gestAge || deliveries.length > 0) && (
                            <div className="flex flex-wrap items-center gap-x-1.5 text-xs">
                              {gestAge && <span className="font-semibold text-default">{gestAge} wks</span>}
                              {gestAge && deliveries.length > 0 && <span className="text-secondary">·</span>}
                              {deliveries.length > 0 && <span className="text-default">{deliveryDisplay}</span>}
                            </div>
                          )
                        ) : (
                          (gestAge || deliveries.length > 0) && (
                            <div className="flex items-center justify-between text-sm">
                              {gestAge && <span className="font-semibold text-default">{gestAge} wks</span>}
                              {deliveries.length > 0 && allSameDelivery && (
  <span className="font-semibold text-default">
    {deliveryDisplay}
  </span>
)}
                            </div>
                          )
                        )}

                        {/* Baby details — per-fetus delivery shown for mixed modes */}
                        {hasBabyDetails && (
                          <div className="text-sm leading-[1.3] space-y-0.5">
                            {Array.from({ length: babyCount }).map((_, i) => (
                              <div key={i} className="flex flex-wrap gap-x-1 text-default">
                                <span className="font-medium text-secondary">{i + 1}.</span>
                                <span>{outcomes[i] || "-"}</span>
                                {genders[i] && <><span className="text-default/40">|</span><span>{genders[i]}</span></>}
                                {weights[i] && <><span className="text-default/40">|</span><span>{weights[i]}g</span></>}
                                {mixedDeliveries && deliveries[i] && (
                                  <><span className="text-default/30">·</span><span className="text-secondary">{deliveries[i]}</span></>
                                )}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Risks & Remarks with dashed separator */}
                        {/* {(risks || remarks) && (
                          <div className="flex flex-wrap gap-x-3 text-[13px] text-secondary border-t border-default/30 pt-2 mt-0.5">
                            {risks && <span><span className="text-tertiary">Risks:</span> {risks}</span>}
                            {remarks && <span><span className="text-tertiary">Remarks:</span> {remarks}</span>}
                          </div>
                        )} */}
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
                        appError={appError}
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
        canEdit={canEdit}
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
        canEdit={canEdit}
        canCreate={canCreate}
      />
    </>
  );
}
