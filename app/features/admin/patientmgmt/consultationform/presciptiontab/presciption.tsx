// prescription-section.tsx
import { SaveButton } from "@/features/shared/components/button/save-button";
import {
  DetailPanelCard,
  DetailPanelContent,
  DetailPanelHeader,
  DetailPanelTitle
} from "@/features/shared/components/card/detail-panel-card";
import { Button } from "@/ui/components/button";
import { DataTable } from "@/features/shared/components/datatable";
import { DataTableContainer } from "@/features/shared/components/containers/data-table-container";
import { DataTableError, DataTableEmpty } from "@/features/shared/components/datatable/components";
import { toAppError } from "@/core/error/app-error-factory";
import { Observer } from "mobx-react-lite";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useConsultationFormStore } from "../context";
import { usePrescriptionColumns } from "./presciptioncolumn";
import { AddPrescriptionDrawer } from "../../shared/prescription/components/add-prescription-drawer";
import { ConfirmationDialog } from "@/ui/components/alert-dialog/confirmation-dialog";
import type { PrescriptionRow } from "../../shared/prescription/types";
import { generatePrescriptionTabPrompt, handlePrescriptionTabTranscriptionResult } from "../transcription";

export function PrescriptionSection() {
  const { t } = useTranslation();
  const store = useConsultationFormStore();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingIndex, setDeletingIndex] = useState<number | null>(null);

  const handleEdit = (index: number, row: PrescriptionRow) => {
    store.prescriptionStore.openEditDrawer(index);
  };

  const handleDelete = (index: number) => {
    setDeletingIndex(index);
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (deletingIndex !== null) {
      store.prescriptionStore.removePrescription(deletingIndex);
    }
    setShowDeleteDialog(false);
    setDeletingIndex(null);
  };

  const handleAddNew = () => {
    store.prescriptionStore.openAddDrawer();
  };

  const handleModalClose = () => {
    store.prescriptionStore.closeDrawer();
  };

  const columns = usePrescriptionColumns({
    onEdit: handleEdit,
    onDelete: handleDelete
  });

  return (
    <>
      <DetailPanelCard>
        <DetailPanelHeader>
          <div className="flex justify-between items-center gap-2">
            <DetailPanelTitle>Prescriptions</DetailPanelTitle>
            <div className="flex items-center gap-2">
              <Observer>
                {() => (
                  <Button
                    variant="default"
                    type="button"
                    onClick={handleAddNew}
                    disabled={store.submitState.isLoading}
                  >
                    Add Prescription
                  </Button>
                )}
              </Observer>
            </div>
          </div>
        </DetailPanelHeader>

        <DetailPanelContent className="p-4">
          <DataTableContainer>
            <Observer>
              {() => (
                <DataTable
                  columns={columns}
                  isInit={() => false}
                  isLoading={() => false}
                  isError={() => false}
                  isLoaded={() => true}
                  getError={() => new Error("No error")}
                  getData={() => store.prescriptionStore.prescriptionsList}
                  errorRenderFn={(error: any) => {
                    const appError = toAppError(error);
                    return (
                      <DataTableError
                        message={appError.message}
                        description={appError.description}
                        appError={appError}
                      />
                    );
                  }}
                  emptyRenderFn={() => (
                    <DataTableEmpty description="No prescriptions added yet. Click 'Add Prescription' to create a new entry." />
                  )}
                />
              )}
            </Observer>
          </DataTableContainer>
        </DetailPanelContent>
      </DetailPanelCard>

      <Observer>
        {() => (
          <AddPrescriptionDrawer
            open={store.prescriptionStore.drawerOpen}
            onClose={handleModalClose}
            store={store.prescriptionStore}
            isEditing={store.prescriptionStore.editingIndex !== null}
            editingIndex={store.prescriptionStore.editingIndex}
          />
        )}
      </Observer>

      <ConfirmationDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        title="Delete Prescription"
        description="Are you sure you want to delete this prescription? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        onConfirm={confirmDelete}
        onCancel={() => {
          setShowDeleteDialog(false);
          setDeletingIndex(null);
        }}
        variant="destructive"
      />
    </>
  );
}
